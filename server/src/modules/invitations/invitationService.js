
const crypto = require("crypto");
const bcrypt = require("bcryptjs");

const User = require("../auth/authModel");
const Invitation = require("./invitationModel");

const {
    sendInvitationEmail,
    sendOtpEmail
} = require("../../services/emailService");

const INVITATION_TTL_MS = 24 * 60 * 60 * 1000;
const OTP_TTL_MS = 10 * 60 * 1000;

// Hash invitation token or OTP
const hashToken = (token) => {
    return crypto.createHash("sha256").update(token).digest("hex");
};

// Create error with status code
const makeError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

// Send invitation to an Agent
const sendInvitation = async (email, admin) => {
    if (typeof email !== "string" || !email.trim()) {
        throw makeError("A valid email address is required.", 400);
    }

    if (admin.role !== "admin" || !admin.organizationId) {
        throw makeError("Only Admins can invite Agents.", 403);
    }

    email = email.trim().toLowerCase();

    const existingUser = await User.findOne({ email });

    if (existingUser) {
        throw makeError("A user with this email already exists.", 409);
    }

    const token = crypto.randomBytes(32).toString("hex");
    const tokenHash = hashToken(token);

    const expiresAt = new Date(Date.now() + INVITATION_TTL_MS);

    const invitation = await Invitation.create({
        email,
        organizationId: admin.organizationId,
        invitedBy: admin._id,
        tokenHash,
        expiresAt
    });

    const frontendUrl = (
        process.env.FRONTEND_URL ||
        process.env.CLIENT_URL?.split(",")[0] ||
        "http://localhost:5173"
    ).replace(/\/+$/, "");

    const invitationUrl =
        `${frontendUrl}/accept-invitation?token=${token}`;

    try {
        await sendInvitationEmail(email, invitationUrl);

        // Remove older pending invitations after successful email delivery
        await Invitation.deleteMany({
            email,
            organizationId: admin.organizationId,
            acceptedAt: null,
            _id: { $ne: invitation._id }
        });

    } catch (error) {
        await Invitation.deleteOne({ _id: invitation._id });

        throw makeError(
            "Unable to send invitation email. Please try again.",
            500
        );
    }

    return {
        email,
        expiresAt,
        message: "Agent invitation sent successfully."
    };
};

// Validate invitation link
const validateInvitation = async (token) => {
    if (typeof token !== "string" || !token.trim()) {
        throw makeError("Invitation token is required.", 400);
    }

    const tokenHash = hashToken(token);

    const invitation = await Invitation.findOne({
        tokenHash,
        acceptedAt: null,
        expiresAt: { $gt: new Date() }
    });

    if (!invitation) {
        throw makeError(
            "Invalid, expired, or already used invitation.",
            400
        );
    }

    return {
        email: invitation.email,
        expiresAt: invitation.expiresAt
    };
};

// Accept invitation and create an unverified Agent account
const acceptInvitation = async (token, name, password) => {
    if (
        typeof token !== "string" ||
        !token.trim() ||
        typeof name !== "string" ||
        !name.trim() ||
        typeof password !== "string" ||
        password.length < 8
    ) {
        throw makeError(
            "Valid invitation token, name, and password (minimum 8 characters) are required.",
            400
        );
    }

    const tokenHash = hashToken(token);
    const now = new Date();

    const invitation = await Invitation.findOne({
        tokenHash,
        acceptedAt: null,
        expiresAt: { $gt: now }
    });

    if (!invitation) {
        throw makeError(
            "Invalid, expired, or already used invitation.",
            400
        );
    }

    const existingUser = await User.findOne({
        email: invitation.email
    });

    if (existingUser) {
        throw makeError(
            "An account with this email already exists.",
            409
        );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Generate a six-digit OTP
    const otp = crypto.randomInt(100000, 1000000).toString();
    const otpHash = hashToken(otp);

    let agent;
    let claimedInvitation = false;

    try {
        // Create Agent using invitation email and organization
        agent = await User.create({
            name: name.trim(),
            email: invitation.email,
            password: hashedPassword,
            role: "agent",
            organizationId: invitation.organizationId,
            isEmailVerified: false,
            emailOtpHash: otpHash,
            emailOtpExpiresAt: new Date(Date.now() + OTP_TTL_MS),
            emailOtpAttempts: 0,
            emailOtpLastSentAt: new Date()
        });

        // Atomically mark invitation as accepted
        const claimed = await Invitation.findOneAndUpdate(
            {
                _id: invitation._id,
                acceptedAt: null,
                expiresAt: { $gt: new Date() }
            },
            {
                $set: { acceptedAt: new Date() }
            },
            { new: true }
        );

        if (!claimed) {
            throw makeError(
                "This invitation has already been used or expired.",
                400
            );
        }

        claimedInvitation = true;

        // Send OTP to invited email
        await sendOtpEmail(invitation.email, otp);

    } catch (error) {
        // Remove pending account if registration fails
        if (agent) {
            await User.deleteOne({ _id: agent._id });
        }

        // Restore invitation if it was claimed but registration failed
        if (claimedInvitation) {
            await Invitation.updateOne(
                {
                    _id: invitation._id,
                    acceptedAt: { $ne: null }
                },
                {
                    $set: { acceptedAt: null }
                }
            );
        }

        if (error.code === 11000) {
            throw makeError(
                "An account with this email already exists.",
                409
            );
        }

        throw error;
    }

    return {
        email: invitation.email,
        message: "Invitation accepted. Please verify your email using the OTP sent to you."
    };
};

module.exports = {
    sendInvitation,
    validateInvitation,
    acceptInvitation
};

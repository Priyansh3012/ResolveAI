
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const User = require("./authModel");
const Organization = require("../users/organizationModel");
const { generateToken } = require("../../utils/generateToken");
const { sendOtpEmail } = require("../../services/emailService");

const OTP_TTL_MS = 10 * 60 * 1000;
const OTP_RESEND_COOLDOWN_MS = 60 * 1000;
const OTP_MAX_ATTEMPTS = 5;

const hashOtp = (otp) =>
    crypto.createHash("sha256").update(otp).digest("hex");

const makeError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

const signup = async (name, email, password, organizationName) => {
    email = email.trim().toLowerCase();

    const existingUser = await User.findOne({ email });

    if (existingUser) {
        throw makeError("User already exists", 409);
    }

    const otp = crypto.randomInt(100000, 1000000).toString();
    const hashedPassword = await bcrypt.hash(password, 10);

    const organization = await Organization.create({
        name: organizationName,
    });

    let user;

    try {
        user = await User.create({
            name,
            email,
            password: hashedPassword,
            role: "admin",
            organizationId: organization._id,
            isEmailVerified: false,
            emailOtpHash: hashOtp(otp),
            emailOtpExpiresAt: new Date(Date.now() + OTP_TTL_MS),
            emailOtpAttempts: 0,
            emailOtpLastSentAt: new Date(),
        });

        await sendOtpEmail(email, otp);

        return {
            message: "OTP sent to your email. Verify it to complete signup.",
            email,
        };
    } catch (error) {
        if (user) {
            await User.deleteOne({ _id: user._id }).catch(() => {});
        }

        await Organization.deleteOne({ _id: organization._id }).catch(() => {});

        throw error;
    }
};

const verifyEmailOtp = async (email, otp) => {
    email = email.trim().toLowerCase();

    const user = await User.findOne({ email });

    if (!user) {
        throw makeError("Invalid or expired OTP", 400);
    }

    if (user.isEmailVerified) {
        throw makeError("Email is already verified", 400);
    }

    if (!user.emailOtpHash || !user.emailOtpExpiresAt ||
        user.emailOtpExpiresAt.getTime() <= Date.now()) {
        throw makeError("OTP has expired. Request a new one.", 400);
    }

    if (user.emailOtpAttempts >= OTP_MAX_ATTEMPTS) {
        throw makeError("Too many incorrect attempts. Request a new OTP.", 429);
    }

    if (hashOtp(otp) !== user.emailOtpHash) {
        user.emailOtpAttempts += 1;
        await user.save();
        throw makeError("Invalid or expired OTP", 400);
    }

    user.isEmailVerified = true;
    user.emailOtpHash = undefined;
    user.emailOtpExpiresAt = undefined;
    user.emailOtpAttempts = 0;
    user.emailOtpLastSentAt = undefined;
    await user.save();

    const token = generateToken(user);

    return { user, token };
};

const resendEmailOtp = async (email) => {
    email = email.trim().toLowerCase();

    const user = await User.findOne({ email });

    if (!user) {
        throw makeError("Unable to resend OTP. Check the email address.", 400);
    }

    if (user.isEmailVerified) {
        throw makeError("Email is already verified", 400);
    }

    if (
        user.emailOtpLastSentAt &&
        Date.now() - user.emailOtpLastSentAt.getTime() < OTP_RESEND_COOLDOWN_MS
    ) {
        throw makeError("Please wait before requesting another OTP.", 429);
    }

    const otp = crypto.randomInt(100000, 1000000).toString();

    user.emailOtpHash = hashOtp(otp);
    user.emailOtpExpiresAt = new Date(Date.now() + OTP_TTL_MS);
    user.emailOtpAttempts = 0;
    user.emailOtpLastSentAt = new Date();
    await user.save();

    try {
        await sendOtpEmail(email, otp);
    } catch (error) {
        user.emailOtpHash = undefined;
        user.emailOtpExpiresAt = undefined;
        await user.save();
        throw error;
    }

    return { message: "A new OTP has been sent to your email." };
};

const login = async (email, password) => {
    email = email.trim().toLowerCase();

    const user = await User.findOne({ email });

    if (!user) {
        throw makeError("Invalid email or password", 401);
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
        throw makeError("Invalid email or password", 401);
    }

    if (user.isEmailVerified !== true) {
        throw makeError("Please verify your email before logging in.", 403);
    }

    const token = generateToken(user);

    return { user, token };
};

module.exports = {
    signup,
    verifyEmailOtp,
    resendEmailOtp,
    login,
};

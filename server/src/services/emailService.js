
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_APP_PASSWORD,
    },
});

// Send OTP verification email.
const sendOtpEmail = async (email, otp) => {
    await transporter.sendMail({
        from: `"ResolveAI" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: "Your ResolveAI verification code",
        text: `Your ResolveAI verification code is ${otp}. It expires in 10 minutes. Do not share this code with anyone.`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 480px; margin: auto;">
                <h2>Verify your email</h2>
                <p>Use this code to verify your ResolveAI account:</p>
                <h1 style="letter-spacing: 8px;">${otp}</h1>
                <p>This code expires in 10 minutes.</p>
                <p>If you did not request this code, you can ignore this email.</p>
            </div>
        `,
    });
};

// Send Agent invitation email.
const sendInvitationEmail = async (email, invitationUrl) => {
    await transporter.sendMail({
        from: `"ResolveAI" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: "You're invited to join ResolveAI",
        text: `
You have been invited to join an organization on ResolveAI.

Accept your invitation using this link:

${invitationUrl}

This invitation expires in 24 hours.

If you were not expecting this invitation, you can ignore this email.
        `,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 520px; margin: auto; padding: 24px; color: #333;">
                <h2 style="color: #2563eb;">You're invited to ResolveAI!</h2>

                <p>You have been invited to join an organization as an Agent.</p>

                <p>Click the button below to accept your invitation and create your account.</p>

                <div style="margin: 30px 0;">
                    <a
                        href="${invitationUrl}"
                        style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold;"
                    >
                        Accept Invitation
                    </a>
                </div>

                <p>This invitation expires in <strong>24 hours</strong>.</p>

                <p style="font-size: 13px; color: #777;">
                    If you were not expecting this invitation, you can safely ignore this email.
                </p>

                <hr style="border: none; border-top: 1px solid #eee; margin-top: 30px;" />

                <p style="font-size: 12px; color: #999;">
                    ResolveAI · IT Service Management Platform
                </p>
            </div>
        `,
    });
};

module.exports = {
    sendOtpEmail,
    sendInvitationEmail,
};
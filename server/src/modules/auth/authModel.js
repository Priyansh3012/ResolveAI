
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },

        password: {
            type: String,
            required: true,
        },

        role: {
            type: String,
            enum: ["admin", "agent"],
            required: true,
        },

        organizationId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: "Organization",
        },

        isEmailVerified: {
            type: Boolean,
            default: false,
        },

        emailOtpHash: {
            type: String,
            default: undefined,
        },

        emailOtpExpiresAt: {
            type: Date,
            default: undefined,
        },

        emailOtpAttempts: {
            type: Number,
            default: 0,
        },

        emailOtpLastSentAt: {
            type: Date,
            default: undefined,
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("User", userSchema);

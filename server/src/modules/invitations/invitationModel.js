
const mongoose = require("mongoose");

const invitationSchema = new mongoose.Schema(
    {
        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true,
        },

        organizationId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: "Organization",
        },

        invitedBy: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: "User",
        },

        tokenHash: {
            type: String,
            required: true,
            select: false,
        },

        expiresAt: {
            type: Date,
            required: true,
        },

        acceptedAt: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

// Automatically remove expired invitation documents.
invitationSchema.index(
    { expiresAt: 1 },
    { expireAfterSeconds: 0 }
);

// Find pending invitations for an email and organization.
invitationSchema.index({
    email: 1,
    organizationId: 1,
    acceptedAt: 1,
});

module.exports = mongoose.model("Invitation", invitationSchema);

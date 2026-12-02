const User = require("../auth/authModel");
const { sendInvitation } = require("../invitations/invitationService");

// Get agents belonging to the same organization
const getAgents = async (organizationId) => {
    return await User.find({
        organizationId,
        role: "agent"
    })
        .select("_id name email isEmailVerified")
        .sort({ name: 1 });
};

// Send invitation to an Agent
const inviteAgent = async (email, admin) => {
    return await sendInvitation(email, admin);
};

module.exports = {
    getAgents,
    inviteAgent
};
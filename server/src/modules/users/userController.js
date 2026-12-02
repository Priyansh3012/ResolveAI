
const userService = require("./userService");

// Get agents in the authenticated user's organization.
const getAgents = async (req, res, next) => {
    try {
        const agents = await userService.getAgents(
            req.user.organizationId
        );

        res.status(200).json({
            success: true,
            agents
        });
    } catch (error) {
        next(error);
    }
};

// Invite an Agent to the Admin's organization.
const inviteAgent = async (req, res, next) => {
    try {
        const result = await userService.inviteAgent(
            req.body.email,
            req.user
        );

        res.status(200).json({
            success: true,
            ...result
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getAgents,
    inviteAgent
};

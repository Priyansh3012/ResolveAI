
const invitationService = require("./invitationService");

// Validate invitation link
const validateInvitation = async (req, res, next) => {
    try {
        const { token } = req.body;

        const invitation =
            await invitationService.validateInvitation(token);

        res.status(200).json({
            success: true,
            invitation
        });
    } catch (error) {
        next(error);
    }
};

// Accept invitation
const acceptInvitation = async (req, res, next) => {
    try {
        const { token, name, password } = req.body;

        const result = await invitationService.acceptInvitation(
            token,
            name,
            password
        );

        res.status(201).json({
            success: true,
            ...result
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    validateInvitation,
    acceptInvitation
};

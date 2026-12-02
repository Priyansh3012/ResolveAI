
const express = require("express");
const invitationController = require("../modules/invitations/invitationController");

const router = express.Router();

// Validate invitation
router.post("/validate", invitationController.validateInvitation);

// Accept invitation
router.post("/accept", invitationController.acceptInvitation);

module.exports = router;

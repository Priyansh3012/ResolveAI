
const express = require("express");

const userController = require("../modules/users/userController");
const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

const router = express.Router();

// Only Admins can invite Agents.
router.post(
    "/invite",
    protect,
    authorize("admin"),
    userController.inviteAgent
);

// Only Admins can fetch Agents in their organization.
router.get(
    "/agents",
    protect,
    authorize("admin"),
    userController.getAgents
);

module.exports = router;
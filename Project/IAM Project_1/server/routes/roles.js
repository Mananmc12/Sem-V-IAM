const express = require("express");
const router = express.Router();
const keycloakAdmin = require("../config/keycloak");
const AuditLog = require("../models/AuditLog");
const { getClientIp } = require("../utils/helpers");

const REALM_NAME = process.env.KEYCLOAK_REALM || "access-governance";

// Get all roles
router.get("/", async (req, res) => {
  try {
    const roles = await keycloakAdmin.getRoles(REALM_NAME);
    res.json({ success: true, data: roles });
  } catch (error) {
    console.error("Error fetching roles:", error.message);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to fetch roles",
    });
  }
});

// Get user roles
router.get("/user/:userId", async (req, res) => {
  try {
    const roles = await keycloakAdmin.getUserRoles(REALM_NAME, req.params.userId);
    res.json({ success: true, data: roles });
  } catch (error) {
    console.error("Error fetching user roles:", error.message);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to fetch user roles",
    });
  }
});

// Assign role to user
router.post("/user/:userId/assign", async (req, res) => {
  try {
    const { roleName } = req.body;

    if (!roleName) {
      return res.status(400).json({
        success: false,
        error: "Role name is required",
      });
    }

    await keycloakAdmin.assignRoleToUser(REALM_NAME, req.params.userId, roleName);
    const user = await keycloakAdmin.getUserById(REALM_NAME, req.params.userId);

    try {
      await AuditLog.create({
        userId: req.params.userId,
        username: user.username || "unknown",
        action: "ROLE_ASSIGNED",
        resource: "ROLE",
        details: JSON.stringify({ roleName }),
        ipAddress: getClientIp(req),
        userAgent: req.get("user-agent"),
        status: "SUCCESS",
      });
    } catch (auditError) {
      console.error("Error creating audit log:", auditError.message);
    }

    res.json({
      success: true,
      message: `Role ${roleName} assigned successfully`,
    });
  } catch (error) {
    console.error("Error assigning role:", error.message);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to assign role",
    });
  }
});

// Remove role from user
router.post("/user/:userId/remove", async (req, res) => {
  try {
    const { roleName } = req.body;

    if (!roleName) {
      return res.status(400).json({
        success: false,
        error: "Role name is required",
      });
    }

    await keycloakAdmin.removeRoleFromUser(REALM_NAME, req.params.userId, roleName);
    const user = await keycloakAdmin.getUserById(REALM_NAME, req.params.userId);

    try {
      await AuditLog.create({
        userId: req.params.userId,
        username: user.username || "unknown",
        action: "ROLE_REMOVED",
        resource: "ROLE",
        details: JSON.stringify({ roleName }),
        ipAddress: getClientIp(req),
        userAgent: req.get("user-agent"),
        status: "SUCCESS",
      });
    } catch (auditError) {
      console.error("Error creating audit log:", auditError.message);
    }

    res.json({
      success: true,
      message: `Role ${roleName} removed successfully`,
    });
  } catch (error) {
    console.error("Error removing role:", error.message);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to remove role",
    });
  }
});

module.exports = router;

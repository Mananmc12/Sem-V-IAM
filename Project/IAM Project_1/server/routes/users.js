const express = require("express");
const router = express.Router();
const keycloakAdmin = require("../config/keycloak");
const AuditLog = require("../models/AuditLog");
const { getClientIp } = require("../utils/helpers");

const REALM_NAME = process.env.KEYCLOAK_REALM || "access-governance";

// Get all users
router.get("/", async (req, res) => {
  try {
    const { search, first, max } = req.query;
    const users = await keycloakAdmin.getUsers(REALM_NAME, {
      search: search || "",
      first: parseInt(first) || 0,
      max: parseInt(max) || 100,
    });
    res.json({ success: true, data: users });
  } catch (error) {
    console.error("Error fetching users:", error.message);
    console.error("Full error stack:", error.stack);
    console.error("Error details:", {
      response: error.response?.data,
      status: error.response?.status,
      code: error.code,
    });

    // Provide more helpful error messages
    let errorMessage = error.message || "Failed to fetch users";
    if (error.code === "ECONNREFUSED") {
      errorMessage =
        "Cannot connect to Keycloak server. Please ensure Keycloak is running.";
    } else if (error.response?.status === 401) {
      errorMessage =
        "Keycloak authentication failed. Please check your credentials.";
    } else if (error.response?.status === 404) {
      errorMessage = `Keycloak realm "${REALM_NAME}" not found. Please create it in Keycloak Admin Console.`;
    }

    // Build safe error response (avoid circular references)
    const errorResponse = {
      success: false,
      error: errorMessage,
    };

    if (process.env.NODE_ENV === "development") {
      errorResponse.details = {
        message: error.message,
        code: error.code,
        status: error.response?.status,
        responseData: error.response?.data,
      };
      // Only include stack in development
      if (error.stack) {
        errorResponse.details.stack = error.stack
          .split("\n")
          .slice(0, 5)
          .join("\n"); // Limit stack trace
      }
    }

    res.status(500).json(errorResponse);
  }
});

// Get user by ID
router.get("/:userId", async (req, res) => {
  try {
    const user = await keycloakAdmin.getUserById(REALM_NAME, req.params.userId);
    if (!user) {
      return res.status(404).json({ success: false, error: "User not found" });
    }

    const roles = await keycloakAdmin.getUserRoles(
      REALM_NAME,
      req.params.userId
    );
    user.roles = roles;

    res.json({ success: true, data: user });
  } catch (error) {
    console.error("Error fetching user:", error.message);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to fetch user",
    });
  }
});

// Create user
router.post("/", async (req, res) => {
  try {
    const {
      username,
      email,
      firstName,
      lastName,
      password,
      enabled = true,
    } = req.body;

    if (!username || !email) {
      return res.status(400).json({
        success: false,
        error: "Username and email are required",
      });
    }

    const user = await keycloakAdmin.createUser(REALM_NAME, {
      username,
      email,
      firstName,
      lastName,
      enabled,
      credentials: password
        ? [{ type: "password", value: password, temporary: false }]
        : [],
    });

    // Log audit
    try {
      await AuditLog.create({
        userId: user.id || "unknown",
        username: username,
        action: "USER_CREATED",
        resource: "USER",
        details: JSON.stringify({ email, firstName, lastName }),
        ipAddress: getClientIp(req),
        userAgent: req.get("user-agent"),
        status: "SUCCESS",
      });
    } catch (auditError) {
      console.error("Error creating audit log:", auditError.message);
    }

    res.status(201).json({ success: true, data: user });
  } catch (error) {
    console.error("Error creating user:", error.message);
    console.error("Full error stack:", error.stack);
    console.error("Error details:", {
      response: error.response?.data,
      status: error.response?.status,
      code: error.code,
    });

    // Provide more helpful error messages
    let errorMessage = error.message || "Failed to create user";
    if (error.code === "ECONNREFUSED") {
      errorMessage =
        "Cannot connect to Keycloak server. Please ensure Keycloak is running.";
    } else if (error.response?.status === 401) {
      errorMessage =
        "Keycloak authentication failed. Please check your credentials.";
    } else if (error.response?.status === 409) {
      errorMessage = "User already exists with this username or email.";
    } else if (error.response?.status === 404) {
      errorMessage = `Keycloak realm "${REALM_NAME}" not found. Please create it in Keycloak Admin Console.`;
    }

    // Build safe error response (avoid circular references)
    const errorResponse = {
      success: false,
      error: errorMessage,
    };

    if (process.env.NODE_ENV === "development") {
      errorResponse.details = {
        message: error.message,
        code: error.code,
        status: error.response?.status,
        responseData: error.response?.data,
      };
      // Only include stack in development
      if (error.stack) {
        errorResponse.details.stack = error.stack
          .split("\n")
          .slice(0, 5)
          .join("\n"); // Limit stack trace
      }
    }

    res.status(500).json(errorResponse);
  }
});

// Update user
router.put("/:userId", async (req, res) => {
  try {
    const updateData = { ...req.body };
    if (updateData.password === "" || !updateData.password) {
      delete updateData.password;
    }

    if (updateData.password) {
      updateData.credentials = [
        { type: "password", value: updateData.password, temporary: false },
      ];
      delete updateData.password;
    }

    const user = await keycloakAdmin.updateUser(
      REALM_NAME,
      req.params.userId,
      updateData
    );

    // Log audit
    try {
      await AuditLog.create({
        userId: req.params.userId,
        username: req.body.username || "unknown",
        action: "USER_UPDATED",
        resource: "USER",
        details: JSON.stringify(updateData),
        ipAddress: getClientIp(req),
        userAgent: req.get("user-agent"),
        status: "SUCCESS",
      });
    } catch (auditError) {
      console.error("Error creating audit log:", auditError.message);
    }

    res.json({ success: true, data: user });
  } catch (error) {
    console.error("Error updating user:", error.message);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to update user",
    });
  }
});

// Delete user
router.delete("/:userId", async (req, res) => {
  try {
    const user = await keycloakAdmin.getUserById(REALM_NAME, req.params.userId);
    await keycloakAdmin.deleteUser(REALM_NAME, req.params.userId);

    // Log audit
    try {
      await AuditLog.create({
        userId: req.params.userId,
        username: user.username || "unknown",
        action: "USER_DELETED",
        resource: "USER",
        details: JSON.stringify({ userId: req.params.userId }),
        ipAddress: getClientIp(req),
        userAgent: req.get("user-agent"),
        status: "SUCCESS",
      });
    } catch (auditError) {
      console.error("Error creating audit log:", auditError.message);
    }

    res.json({ success: true, message: "User deleted successfully" });
  } catch (error) {
    console.error("Error deleting user:", error.message);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to delete user",
    });
  }
});

// Disable user
router.post("/:userId/disable", async (req, res) => {
  try {
    await keycloakAdmin.disableUser(REALM_NAME, req.params.userId);
    const user = await keycloakAdmin.getUserById(REALM_NAME, req.params.userId);

    try {
      await AuditLog.create({
        userId: req.params.userId,
        username: user.username || "unknown",
        action: "USER_DISABLED",
        resource: "USER",
        ipAddress: getClientIp(req),
        userAgent: req.get("user-agent"),
        status: "SUCCESS",
      });
    } catch (auditError) {
      console.error("Error creating audit log:", auditError.message);
    }

    res.json({ success: true, message: "User disabled successfully" });
  } catch (error) {
    console.error("Error disabling user:", error.message);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to disable user",
    });
  }
});

// Enable user
router.post("/:userId/enable", async (req, res) => {
  try {
    await keycloakAdmin.enableUser(REALM_NAME, req.params.userId);
    const user = await keycloakAdmin.getUserById(REALM_NAME, req.params.userId);

    try {
      await AuditLog.create({
        userId: req.params.userId,
        username: user.username || "unknown",
        action: "USER_ENABLED",
        resource: "USER",
        ipAddress: getClientIp(req),
        userAgent: req.get("user-agent"),
        status: "SUCCESS",
      });
    } catch (auditError) {
      console.error("Error creating audit log:", auditError.message);
    }

    res.json({ success: true, message: "User enabled successfully" });
  } catch (error) {
    console.error("Error enabling user:", error.message);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to enable user",
    });
  }
});

module.exports = router;

const express = require("express");
const router = express.Router();
const keycloakAdmin = require("../config/keycloak");
const AuditLog = require("../models/AuditLog");
const Session = require("../models/Session");
const { Op } = require("sequelize");

const REALM_NAME = process.env.KEYCLOAK_REALM || "access-governance";

// Get access governance overview
router.get("/overview", async (req, res) => {
  try {
    let users = [];
    let roles = [];
    let activeSessions = 0;
    let totalAuditLogs = 0;
    let recentAuditLogs = [];

    // Try to fetch Keycloak data
    try {
      users = await keycloakAdmin.getUsers(REALM_NAME, { max: 1000 });
      roles = await keycloakAdmin.getRoles(REALM_NAME);
    } catch (keycloakError) {
      console.error("Keycloak error in governance overview:", keycloakError.message);
      console.error("Full error:", keycloakError);
      // Continue with default values if Keycloak fails
    }

    // Try to fetch database data
    try {
      activeSessions = await Session.count({ where: { isActive: true } });
      totalAuditLogs = await AuditLog.count();
      recentAuditLogs = await AuditLog.findAll({
        order: [["timestamp", "DESC"]],
        limit: 10,
      });
    } catch (dbError) {
      console.error("Database error in governance overview:", dbError.message);
      console.error("Full error:", dbError);
      // Continue with default values if database fails
    }

    res.json({
      success: true,
      data: {
        totalUsers: Array.isArray(users) ? users.length : 0,
        totalRoles: Array.isArray(roles) ? roles.length : 0,
        activeSessions,
        totalAuditLogs,
        recentActivity: recentAuditLogs,
      },
    });
  } catch (error) {
    console.error("Error fetching governance overview:", error.message);
    console.error("Full error stack:", error.stack);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to fetch governance data",
      details: process.env.NODE_ENV === "development" ? error.stack : undefined,
    });
  }
});

// Get user access summary
router.get("/user/:userId/access-summary", async (req, res) => {
  try {
    const user = await keycloakAdmin.getUserById(REALM_NAME, req.params.userId);
    const roles = await keycloakAdmin.getUserRoles(REALM_NAME, req.params.userId);
    const sessions = await Session.findAll({
      where: { userId: req.params.userId, isActive: true },
    });

    const userAuditLogs = await AuditLog.findAll({
      where: { userId: req.params.userId },
      order: [["timestamp", "DESC"]],
      limit: 20,
    });

    res.json({
      success: true,
      data: {
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          enabled: user.enabled,
          createdTimestamp: user.createdTimestamp,
        },
        roles,
        activeSessions: sessions.length,
        recentActivity: userAuditLogs,
      },
    });
  } catch (error) {
    console.error("Error fetching user access summary:", error.message);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to fetch user access summary",
    });
  }
});

// Get compliance report
router.get("/compliance-report", async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const where = {};

    if (startDate || endDate) {
      where.timestamp = {};
      if (startDate) where.timestamp[Op.gte] = new Date(startDate);
      if (endDate) where.timestamp[Op.lte] = new Date(endDate);
    }

    const failedLogins = await AuditLog.count({
      where: {
        ...where,
        action: "LOGIN",
        status: "FAILED",
      },
    });

    const roleChanges = await AuditLog.count({
      where: {
        ...where,
        action: {
          [Op.in]: ["ROLE_ASSIGNED", "ROLE_REMOVED"],
        },
      },
    });

    const userChanges = await AuditLog.count({
      where: {
        ...where,
        action: {
          [Op.in]: ["USER_CREATED", "USER_UPDATED", "USER_DELETED"],
        },
      },
    });

    const securityIncidents = await AuditLog.findAll({
      where: {
        ...where,
        status: "FAILED",
        action: {
          [Op.in]: ["LOGIN", "PERMISSION_CHANGED"],
        },
      },
      order: [["timestamp", "DESC"]],
      limit: 50,
    });

    res.json({
      success: true,
      data: {
        period: {
          startDate: startDate || "all",
          endDate: endDate || "all",
        },
        metrics: {
          failedLogins,
          roleChanges,
          userChanges,
          securityIncidents: securityIncidents.length,
        },
        securityIncidents,
      },
    });
  } catch (error) {
    console.error("Error fetching compliance report:", error.message);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to fetch compliance report",
    });
  }
});

module.exports = router;

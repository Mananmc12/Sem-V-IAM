const express = require("express");
const router = express.Router();
const AuditLog = require("../models/AuditLog");
const { Op, Sequelize } = require("sequelize");
const keycloakAdmin = require("../config/keycloak");
const { mapKeycloakError } = require("../utils/keycloakError");

const REALM_NAME = process.env.KEYCLOAK_REALM || "access-governance";

// Get all audit logs
router.get("/", async (req, res) => {
  try {
    const {
      page = 1,
      limit = 50,
      action,
      status,
      userId,
      startDate,
      endDate,
    } = req.query;

    const where = {};

    if (action) where.action = action;
    if (status) where.status = status;
    if (userId) where.userId = userId;

    if (startDate || endDate) {
      where.timestamp = {};
      if (startDate) where.timestamp[Op.gte] = new Date(startDate);
      if (endDate) where.timestamp[Op.lte] = new Date(endDate);
    }

    const offset = (parseInt(page) - 1) * parseInt(limit);

    const { count, rows } = await AuditLog.findAndCountAll({
      where,
      order: [["timestamp", "DESC"]],
      limit: parseInt(limit),
      offset,
    });

    res.json({
      success: true,
      data: rows,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(count / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error("Error fetching audit logs:", error.message);
    console.error("Full error stack:", error.stack);
    const { status, body } = mapKeycloakError(error);
    res.status(status).json(body);
  }
});

// Get audit logs by user
router.get("/user/:userId", async (req, res) => {
  try {
    const logs = await AuditLog.findAll({
      where: { userId: req.params.userId },
      order: [["timestamp", "DESC"]],
      limit: 100,
    });
    res.json({ success: true, data: logs });
  } catch (error) {
    const { status, body } = mapKeycloakError(error);
    res.status(status).json(body);
  }
});

// Get audit statistics
router.get("/statistics", async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const where = {};
    if (startDate || endDate) {
      where.timestamp = {};
      if (startDate) where.timestamp[Op.gte] = new Date(startDate);
      if (endDate) where.timestamp[Op.lte] = new Date(endDate);
    }

    const totalLogs = await AuditLog.count({ where });
    const successLogs = await AuditLog.count({
      where: { ...where, status: "SUCCESS" },
    });
    const failedLogs = await AuditLog.count({
      where: { ...where, status: "FAILED" },
    });

    const actionCounts = await AuditLog.findAll({
      where,
      attributes: [
        "action",
        [Sequelize.fn("COUNT", Sequelize.col("id")), "count"],
      ],
      group: ["action"],
      raw: true,
    });

    res.json({
      success: true,
      data: {
        total: totalLogs,
        success: successLogs,
        failed: failedLogs,
        actionBreakdown: actionCounts,
      },
    });
  } catch (error) {
    const { status, body } = mapKeycloakError(error);
    res.status(status).json(body);
  }
});

// Get Keycloak events
router.get("/keycloak-events", async (req, res) => {
  try {
    const { type, max = 100 } = req.query;
    const events = await keycloakAdmin.getEvents(REALM_NAME, {
      type,
      max: parseInt(max),
    });
    res.json({ success: true, data: events });
  } catch (error) {
    const { status, body } = mapKeycloakError(error);
    res.status(status).json(body);
  }
});

module.exports = router;

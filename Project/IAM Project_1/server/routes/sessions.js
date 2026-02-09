const express = require("express");
const router = express.Router();
const Session = require("../models/Session");
const keycloakAdmin = require("../config/keycloak");
const { mapKeycloakError } = require("../utils/keycloakError");
const { Op } = require("sequelize");

const REALM_NAME = process.env.KEYCLOAK_REALM || "access-governance";

// Get all active sessions
router.get("/active", async (req, res) => {
  try {
    const sessions = await Session.findAll({
      where: { isActive: true },
      order: [["lastActivity", "DESC"]],
    });
    res.json({ success: true, data: sessions });
  } catch (error) {
    const { status, body } = mapKeycloakError(error);
    res.status(status).json(body);
  }
});

// Get sessions by user
router.get("/user/:userId", async (req, res) => {
  try {
    const sessions = await Session.findAll({
      where: { userId: req.params.userId },
      order: [["loginTime", "DESC"]],
    });
    res.json({ success: true, data: sessions });
  } catch (error) {
    const { status, body } = mapKeycloakError(error);
    res.status(status).json(body);
  }
});

// Get session by ID
router.get("/:sessionId", async (req, res) => {
  try {
    const session = await Session.findOne({
      where: { sessionId: req.params.sessionId },
    });

    if (!session) {
      return res
        .status(404)
        .json({ success: false, error: "Session not found" });
    }

    res.json({ success: true, data: session });
  } catch (error) {
    const { status, body } = mapKeycloakError(error);
    res.status(status).json(body);
  }
});

// Terminate session
router.delete("/:sessionId", async (req, res) => {
  try {
    const session = await Session.findOne({
      where: { sessionId: req.params.sessionId },
    });

    if (!session) {
      return res
        .status(404)
        .json({ success: false, error: "Session not found" });
    }

    await session.update({ isActive: false });

    res.json({ success: true, message: "Session terminated successfully" });
  } catch (error) {
    const { status, body } = mapKeycloakError(error);
    res.status(status).json(body);
  }
});

// Get session statistics
router.get("/statistics/overview", async (req, res) => {
  try {
    const totalSessions = await Session.count();
    const activeSessions = await Session.count({ where: { isActive: true } });
    const inactiveSessions = totalSessions - activeSessions;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todaySessions = await Session.count({
      where: {
        loginTime: {
          [Op.gte]: today,
        },
      },
    });

    res.json({
      success: true,
      data: {
        total: totalSessions,
        active: activeSessions,
        inactive: inactiveSessions,
        today: todaySessions,
      },
    });
  } catch (error) {
    const { status, body } = mapKeycloakError(error);
    res.status(status).json(body);
  }
});

module.exports = router;

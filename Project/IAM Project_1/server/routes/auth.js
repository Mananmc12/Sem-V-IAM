const express = require('express');
const router = express.Router();
const AuditLog = require('../models/AuditLog');
const Session = require('../models/Session');
const { getClientIp } = require('../utils/helpers');
const crypto = require('crypto');

// Log login attempt
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const ipAddress = getClientIp(req);
    const userAgent = req.get('user-agent');

    // Note: Actual authentication should be handled by Keycloak
    // This endpoint logs the attempt
    // In production, integrate with Keycloak's token endpoint

    await AuditLog.create({
      userId: 'pending',
      username: username || 'unknown',
      action: 'LOGIN',
      resource: 'AUTH',
      details: JSON.stringify({ username }),
      ipAddress,
      userAgent,
      status: 'SUCCESS',
    });

    res.json({
      success: true,
      message: 'Login attempt logged. Use Keycloak for actual authentication.',
      note: 'Integrate with Keycloak token endpoint for production',
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Log logout
router.post('/logout', async (req, res) => {
  try {
    const { userId, sessionId } = req.body;
    const ipAddress = getClientIp(req);
    const userAgent = req.get('user-agent');

    if (sessionId) {
      await Session.update(
        { isActive: false },
        { where: { sessionId } }
      );
    }

    await AuditLog.create({
      userId: userId || 'unknown',
      username: 'unknown',
      action: 'LOGOUT',
      resource: 'AUTH',
      ipAddress,
      userAgent,
      status: 'SUCCESS',
    });

    res.json({ success: true, message: 'Logout logged successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Create session (called after successful login)
router.post('/session', async (req, res) => {
  try {
    const { userId, username, ipAddress, userAgent } = req.body;
    const sessionId = crypto.randomUUID();

    const session = await Session.create({
      userId,
      username,
      sessionId,
      ipAddress: ipAddress || getClientIp(req),
      userAgent: userAgent || req.get('user-agent'),
      isActive: true,
    });

    res.json({ success: true, data: session });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;


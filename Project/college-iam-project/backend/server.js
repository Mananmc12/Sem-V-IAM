// backend/server.js
const express = require("express");
const cors = require("cors");
const axios = require("axios");
const app = express();

app.use(cors());
app.use(express.json());

// Return empty response for favicon requests to avoid 404 noise
app.get("/favicon.ico", (req, res) => res.sendStatus(204));

// Relax CSP for API responses to allow local-dev connections (frontend, Keycloak, websocket, devtools)
app.use((req, res, next) => {
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net https://fonts.googleapis.com; script-src 'self' https://cdn.tailwindcss.com; connect-src 'self' http://localhost:3000 http://localhost:3001 http://localhost:8080 ws://localhost:3000 ws://localhost:3001 wss://localhost:3001 http://* https://*; font-src 'self' https://fonts.gstatic.com"
  );
  next();
});

const KEYCLOAK_URL = process.env.KEYCLOAK_URL || "http://localhost:8080";
const REALM = process.env.KEYCLOAK_REALM || "college-realm";
const CLIENT_ID = process.env.KEYCLOAK_CLIENT_ID || "iam-admin-client";
const CLIENT_SECRET =
  process.env.KEYCLOAK_CLIENT_SECRET || "your-client-secret";

// JWT verification setup (validate incoming user tokens)
const jwt = require("jsonwebtoken");
const jwksClient = require("jwks-rsa");

const jwks = jwksClient({
  jwksUri: `${KEYCLOAK_URL}/realms/${REALM}/protocol/openid-connect/certs`,
  cache: true,
  rateLimit: true,
});

function getKey(header, callback) {
  if (!header || !header.kid)
    return callback(new Error("Invalid token header"));
  jwks.getSigningKey(header.kid, (err, key) => {
    if (err) return callback(err);
    const signingKey = key.getPublicKey ? key.getPublicKey() : key.rsaPublicKey;
    callback(null, signingKey);
  });
}

function verifyToken(req, res, next) {
  const auth = req.headers.authorization || req.headers.Authorization;
  if (!auth || !auth.startsWith("Bearer ")) {
    return res
      .status(401)
      .json({ success: false, message: "Missing Authorization header" });
  }

  const token = auth.split(" ")[1];

  jwt.verify(token, getKey, {}, (err, decoded) => {
    if (err) {
      console.error("Token verification error:", err.message || err);
      return res.status(401).json({ success: false, message: "Invalid token" });
    }

    // Allow tokens issued by the realm regardless of hostname differences
    // (e.g., token.iss may be http://localhost:8080/... while server's KEYCLOAK_URL is http://keycloak:8080)
    const iss = decoded && decoded.iss;
    if (!iss || !iss.endsWith(`/realms/${REALM}`)) {
      console.error("Token issuer mismatch", iss);
      return res
        .status(401)
        .json({ success: false, message: "Invalid token issuer" });
    }

    req.user = decoded;
    next();
  });
}

function requireAdminRole(req, res, next) {
  const decoded = req.user;
  const realmRoles = decoded?.realm_access?.roles || [];
  const resourceRoles = decoded?.resource_access?.[CLIENT_ID]?.roles || [];
  const roles = [...realmRoles, ...resourceRoles];

  if (roles.includes("admin")) return next();

  return res
    .status(403)
    .json({ success: false, message: "Admin role required" });
}

let accessToken = null;
let tokenExpiry = 0;

// Get admin access token
async function getAdminToken() {
  if (accessToken && Date.now() < tokenExpiry) {
    return accessToken;
  }

  try {
    const response = await axios.post(
      `${KEYCLOAK_URL}/realms/${REALM}/protocol/openid-connect/token`,
      new URLSearchParams({
        grant_type: "client_credentials",
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
      }),
      { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
    );

    accessToken = response.data.access_token;
    tokenExpiry = Date.now() + response.data.expires_in * 1000 - 60000;
    return accessToken;
  } catch (error) {
    console.error(
      "Error getting admin token:",
      error.response?.data || error.message
    );
    throw error;
  }
}

// Provision new user
app.post(
  "/api/users/provision",
  verifyToken,
  requireAdminRole,
  async (req, res) => {
    try {
      const {
        username,
        email,
        firstName,
        lastName,
        role,
        department,
        studentId,
      } = req.body;
      const token = await getAdminToken();

      const userData = {
        username,
        email,
        firstName,
        lastName,
        enabled: true,
        emailVerified: true,
        attributes: {
          department: [department],
          studentId: [studentId || ""],
          role: [role],
        },
        credentials: [
          {
            type: "password",
            value: "TempPassword123!",
            temporary: true,
          },
        ],
      };

      const response = await axios.post(
        `${KEYCLOAK_URL}/admin/realms/${REALM}/users`,
        userData,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const userId = response.headers.location.split("/").pop();

      // Assign role
      await assignRole(userId, role, token);

      res.json({
        success: true,
        userId,
        message: "User provisioned successfully",
        tempPassword: "TempPassword123!",
      });
    } catch (error) {
      console.error(
        "Provisioning error:",
        error.response?.data || error.message
      );
      res.status(500).json({
        success: false,
        message:
          error.response?.data?.errorMessage || "Failed to provision user",
      });
    }
  }
);

// Assign role to user
async function assignRole(userId, roleName, token) {
  try {
    const rolesResponse = await axios.get(
      `${KEYCLOAK_URL}/admin/realms/${REALM}/roles`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    const role = rolesResponse.data.find((r) => r.name === roleName);
    if (!role) {
      console.warn(`Role ${roleName} not found`);
      return;
    }

    await axios.post(
      `${KEYCLOAK_URL}/admin/realms/${REALM}/users/${userId}/role-mappings/realm`,
      [{ id: role.id, name: role.name }],
      { headers: { Authorization: `Bearer ${token}` } }
    );
  } catch (error) {
    console.error(
      "Error assigning role:",
      error.response?.data || error.message
    );
  }
}

// Get all users
app.get("/api/users", verifyToken, requireAdminRole, async (req, res) => {
  try {
    const token = await getAdminToken();
    const response = await axios.get(
      `${KEYCLOAK_URL}/admin/realms/${REALM}/users`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    const users = response.data.map((user) => ({
      id: user.id,
      username: user.username,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      enabled: user.enabled,
      department: user.attributes?.department?.[0] || "",
      studentId: user.attributes?.studentId?.[0] || "",
      role: user.attributes?.role?.[0] || "",
      createdTimestamp: user.createdTimestamp,
    }));

    res.json({ success: true, users });
  } catch (error) {
    console.error(
      "Error fetching users:",
      error.response?.data || error.message
    );
    res.status(500).json({ success: false, message: "Failed to fetch users" });
  }
});

// Get user by ID
app.get("/api/users/:id", verifyToken, requireAdminRole, async (req, res) => {
  try {
    const token = await getAdminToken();
    const response = await axios.get(
      `${KEYCLOAK_URL}/admin/realms/${REALM}/users/${req.params.id}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    res.json({ success: true, user: response.data });
  } catch (error) {
    res.status(404).json({ success: false, message: "User not found" });
  }
});

// Update user
app.put("/api/users/:id", verifyToken, requireAdminRole, async (req, res) => {
  try {
    const token = await getAdminToken();
    const { firstName, lastName, email, department, role } = req.body;

    await axios.put(
      `${KEYCLOAK_URL}/admin/realms/${REALM}/users/${req.params.id}`,
      {
        firstName,
        lastName,
        email,
        attributes: {
          department: [department],
          role: [role],
        },
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );

    res.json({ success: true, message: "User updated successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to update user" });
  }
});

// Deprovision user (disable)
app.post(
  "/api/users/:id/deprovision",
  verifyToken,
  requireAdminRole,
  async (req, res) => {
    try {
      const token = await getAdminToken();

      await axios.put(
        `${KEYCLOAK_URL}/admin/realms/${REALM}/users/${req.params.id}`,
        { enabled: false },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      res.json({ success: true, message: "User deprovisioned successfully" });
    } catch (error) {
      res
        .status(500)
        .json({ success: false, message: "Failed to deprovision user" });
    }
  }
);

// Delete user permanently
app.delete(
  "/api/users/:id",
  verifyToken,
  requireAdminRole,
  async (req, res) => {
    try {
      const token = await getAdminToken();

      await axios.delete(
        `${KEYCLOAK_URL}/admin/realms/${REALM}/users/${req.params.id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      res.json({ success: true, message: "User deleted successfully" });
    } catch (error) {
      res
        .status(500)
        .json({ success: false, message: "Failed to delete user" });
    }
  }
);

// Bulk provision users
app.post(
  "/api/users/bulk-provision",
  verifyToken,
  requireAdminRole,
  async (req, res) => {
    try {
      const { users } = req.body;
      const results = [];

      for (const user of users) {
        try {
          const token = await getAdminToken();
          const userData = {
            username: user.username,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            enabled: true,
            emailVerified: true,
            attributes: {
              department: [user.department],
              studentId: [user.studentId || ""],
              role: [user.role],
            },
            credentials: [
              {
                type: "password",
                value: "TempPassword123!",
                temporary: true,
              },
            ],
          };

          const response = await axios.post(
            `${KEYCLOAK_URL}/admin/realms/${REALM}/users`,
            userData,
            { headers: { Authorization: `Bearer ${token}` } }
          );

          const userId = response.headers.location.split("/").pop();
          await assignRole(userId, user.role, token);

          results.push({ username: user.username, success: true });
        } catch (error) {
          results.push({
            username: user.username,
            success: false,
            error: error.response?.data?.errorMessage || "Failed",
          });
        }
      }

      res.json({ success: true, results });
    } catch (error) {
      res
        .status(500)
        .json({ success: false, message: "Bulk provisioning failed" });
    }
  }
);

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok", service: "College IAM Backend" });
});

const PORT = process.env.PORT || 3000;
const server = app.listen(PORT, () => {
  console.log(`Backend server running on port ${PORT}`);
});

// Graceful shutdown handling
const gracefulShutdown = (signal) => {
  console.log(`Received ${signal}, shutting down gracefully...`);
  server.close(() => {
    console.log("HTTP server closed");
    process.exit(0);
  });

  // Force shutdown after 10 seconds
  setTimeout(() => {
    console.error("Forced shutdown after timeout");
    process.exit(1);
  }, 10000);
};

// Handle termination signals
process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT"));

// Handle uncaught exceptions
process.on("uncaughtException", (error) => {
  console.error("Uncaught Exception:", error);
  gracefulShutdown("uncaughtException");
});

// Handle unhandled promise rejections
process.on("unhandledRejection", (reason, promise) => {
  console.error("Unhandled Rejection at:", promise, "reason:", reason);
  gracefulShutdown("unhandledRejection");
});

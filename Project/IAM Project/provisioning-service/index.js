require("dotenv").config();
const express = require("express");
const bodyParser = require("body-parser");
const KeycloakAdminClient = require("@keycloak/keycloak-admin-client");
const cors = require("cors");

const app = express();
app.use(bodyParser.json());
app.use(cors());

// Validate environment variables
const KEYCLOAK_BASE_URL =
  process.env.KEYCLOAK_BASE_URL || "http://localhost:8080";
const KEYCLOAK_REALM = process.env.KEYCLOAK_REALM || "college-iam";
const KC_CLIENT_ID = process.env.KC_CLIENT_ID || "provisioning-service";
const KC_CLIENT_SECRET = process.env.KC_CLIENT_SECRET;

if (!KC_CLIENT_SECRET || KC_CLIENT_SECRET.includes("<<PASTE")) {
  console.error("❌ ERROR: KC_CLIENT_SECRET is not set in .env file!");
  console.error("Please set KC_CLIENT_SECRET in provisioning-service/.env");
  console.error(
    "Get the secret from Keycloak: Clients → provisioning-service → Credentials tab"
  );
  process.exit(1);
}

console.log("🔧 Configuration:");
console.log(`   Keycloak URL: ${KEYCLOAK_BASE_URL}`);
console.log(`   Realm: ${KEYCLOAK_REALM}`);
console.log(`   Client ID: ${KC_CLIENT_ID}`);

const kc = new KeycloakAdminClient.default({
  baseUrl: KEYCLOAK_BASE_URL,
  realmName: KEYCLOAK_REALM,
});

let isAuthenticated = false;

async function init() {
  const maxRetries = 5;
  const retryDelay = 3000; // 3 seconds

  for (let i = 0; i < maxRetries; i++) {
    try {
      console.log(
        `🔄 Attempting to connect to Keycloak... (${i + 1}/${maxRetries})`
      );
      await kc.auth({
        grantType: "client_credentials",
        clientId: KC_CLIENT_ID,
        clientSecret: KC_CLIENT_SECRET,
      });
      isAuthenticated = true;
      console.log("✅ Successfully authenticated with Keycloak!");
      return;
    } catch (err) {
      const errorMsg = err.message || err.toString();
      console.error(`❌ Connection attempt ${i + 1} failed:`, errorMsg);

      if (i < maxRetries - 1) {
        console.log(`⏳ Retrying in ${retryDelay / 1000} seconds...`);
        await new Promise((resolve) => setTimeout(resolve, retryDelay));
      } else {
        console.error("\n❌ Failed to connect to Keycloak after all retries!");
        console.error("\n📋 Troubleshooting:");
        console.error(
          "   1. Make sure Keycloak is running: docker-compose up -d"
        );
        console.error(
          `   2. Verify Keycloak is accessible at: ${KEYCLOAK_BASE_URL}`
        );
        console.error("   3. Check that the realm exists:", KEYCLOAK_REALM);
        console.error("   4. Verify client secret is correct in .env file");
        console.error(
          "   5. Ensure service account roles are assigned in Keycloak"
        );
        // Don't exit - let the server start so user can see the error
      }
    }
  }
}

// Start initialization (non-blocking)
init();

// Favicon handler (prevents browser CSP warnings) - must be early
app.get("/favicon.ico", (req, res) => {
  res.status(204).end(); // No Content - prevents CSP warnings
});

// Root endpoint - API information
app.get("/", (req, res) => {
  res.json({
    service: "Provisioning Service",
    version: "1.0.0",
    status: isAuthenticated ? "ready" : "initializing",
    keycloak: isAuthenticated ? "connected" : "disconnected",
    endpoints: {
      health: "GET /health",
      listUsers: "GET /users",
      createUser: "POST /users",
      disableUser: "PATCH /users/:id/disable",
    },
    documentation: "See README.md for API details",
  });
});

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({
    status: isAuthenticated ? "ok" : "error",
    keycloak: isAuthenticated ? "connected" : "disconnected",
    message: isAuthenticated
      ? "Service is ready"
      : "Keycloak connection not established. Check server logs.",
  });
});

// Middleware to check Keycloak connection
const checkKeycloakConnection = (req, res, next) => {
  if (!isAuthenticated) {
    return res.status(503).json({
      error: "Keycloak connection not established",
      message:
        "Please wait for the service to connect to Keycloak, or check server logs for errors.",
    });
  }
  next();
};

// Create user
app.post("/users", checkKeycloakConnection, async (req, res) => {
  try {
    const { username, email, password, role } = req.body;

    // Validate required fields
    if (!username || !email || !password) {
      return res.status(400).json({
        error: "Missing required fields",
        message: "Username, email, and password are required",
      });
    }

    console.log(
      `Creating user: ${username} (${email}) with role: ${role || "none"}`
    );

    // 1) create user
    await kc.users.create({
      username,
      email,
      enabled: true,
      credentials: [{ type: "password", value: password, temporary: false }],
    });

    // keycloak-admin-client returns location header with id
    // fetch users to get id (or use kc.users.find)
    const users = await kc.users.find({ username });
    const created = users[0];

    if (!created) {
      throw new Error("User was created but could not be retrieved");
    }

    // 2) assign realm role
    if (role) {
      const roles = await kc.roles.find();
      const roleObj = roles.find((r) => r.name === role);
      if (roleObj) {
        await kc.users.addRealmRoleMappings({
          id: created.id,
          roles: [{ id: roleObj.id, name: roleObj.name }],
        });
        console.log(`Assigned role '${role}' to user ${username}`);
      } else {
        console.warn(`Role '${role}' not found, user created without role`);
      }
    }

    console.log(
      `✅ User created successfully: ${username} (ID: ${created.id})`
    );
    res
      .status(201)
      .json({ ok: true, id: created.id, username: created.username });
  } catch (err) {
    console.error("❌ Error creating user:", err);

    // Handle specific Keycloak errors
    let errorMessage = err.message || "Unknown error occurred";
    let statusCode = 500;

    if (err.response) {
      // Keycloak API error
      errorMessage =
        err.response.data?.errorMessage ||
        err.response.data?.error ||
        errorMessage;
      statusCode = err.response.status || 500;
    } else if (
      errorMessage.includes("409") ||
      errorMessage.includes("Conflict")
    ) {
      errorMessage = "User already exists with this username or email";
      statusCode = 409;
    } else if (
      errorMessage.includes("400") ||
      errorMessage.includes("Bad Request")
    ) {
      errorMessage = "Invalid user data provided";
      statusCode = 400;
    }

    res.status(statusCode).json({
      error: errorMessage,
      details: err.response?.data || "Check server logs for more details",
    });
  }
});

// Disable user (de-provision)
app.patch("/users/:id/disable", checkKeycloakConnection, async (req, res) => {
  try {
    const { id } = req.params;
    await kc.users.update({ id }, { enabled: false });
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// List users (for admin portal)
app.get("/users", checkKeycloakConnection, async (req, res) => {
  try {
    const users = await kc.users.find();
    // Filter out service accounts and format response
    const formattedUsers = users.map((user) => ({
      id: user.id,
      username: user.username,
      email: user.email,
      enabled: user.enabled,
      firstName: user.firstName,
      lastName: user.lastName,
      createdTimestamp: user.createdTimestamp,
    }));
    res.json(formattedUsers);
  } catch (err) {
    console.error("Error fetching users:", err);
    const errorMessage = err.message || "Unknown error occurred";
    res.status(500).json({
      error: errorMessage,
      details:
        err.response?.data?.error || "Check server logs for more details",
    });
  }
});

const port = process.env.PORT || 4000;
app.listen(port, () =>
  console.log(`Provisioning service listening on ${port}`)
);

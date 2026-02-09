const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
require("dotenv").config();

const { testConnection } = require("./config/database");
const keycloakAdmin = require("./config/keycloak");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/users", require("./routes/users"));
app.use("/api/roles", require("./routes/roles"));
app.use("/api/audit", require("./routes/audit"));
app.use("/api/sessions", require("./routes/sessions"));
app.use("/api/governance", require("./routes/governance"));

// Root route
app.get("/", (req, res) => {
  res.json({
    message: "Access Governance System API",
    version: "1.0.0",
    status: "running",
    endpoints: {
      health: "/api/health",
      users: "/api/users",
      roles: "/api/roles",
      audit: "/api/audit",
      sessions: "/api/sessions",
      governance: "/api/governance",
    },
  });
});

// Health check
app.get("/api/health", async (req, res) => {
  const health = {
    status: "OK",
    message: "Access Governance System API is running",
    services: {
      database: "unknown",
      keycloak: "unknown",
    },
  };

  // Check database
  try {
    const { sequelize } = require("./config/database");
    await sequelize.authenticate();
    health.services.database = "connected";
  } catch (error) {
    health.services.database = `error: ${error.message}`;
    health.status = "degraded";
  }

  // Check Keycloak
  try {
    await keycloakAdmin.getAccessToken();
    health.services.keycloak = "connected";
  } catch (error) {
    health.services.keycloak = `error: ${error.message}`;
    health.status = "degraded";
  }

  const statusCode = health.status === "OK" ? 200 : 503;
  res.status(statusCode).json(health);
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("Error:", err.message);
  res.status(err.status || 500).json({
    success: false,
    error: err.message || "Internal server error",
  });
});

// Initialize and start server
async function startServer() {
  // Test database connection
  try {
    await testConnection();
    console.log("✅ Database connected");
  } catch (error) {
    console.warn("⚠️  Database connection failed - some features may not work");
  }

  // Test Keycloak connection
  try {
    await keycloakAdmin.getAccessToken();
    console.log("✅ Keycloak connected");
  } catch (error) {
    console.error("❌ Keycloak connection failed:", error.message);
    console.warn("⚠️  Keycloak features will not work until connection is fixed");
  }

  // Start server
  const server = app.listen(PORT, () => {
    console.log(`\n🚀 Server running on http://localhost:${PORT}`);
    console.log(`📊 API ready\n`);
  });

  server.on("error", (error) => {
    if (error.code === "EADDRINUSE") {
      console.error(`❌ Port ${PORT} is already in use`);
      console.error(`   Change PORT in .env or stop the process using port ${PORT}`);
      process.exit(1);
    }
  });

  process.on("uncaughtException", (error) => {
    console.error("Uncaught Exception:", error);
    server.close(() => process.exit(1));
  });

  process.on("unhandledRejection", (reason) => {
    console.error("Unhandled Rejection:", reason);
    server.close(() => process.exit(1));
  });
}

startServer();

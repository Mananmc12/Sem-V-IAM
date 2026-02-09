const { Sequelize } = require("sequelize");
require("dotenv").config();

const sequelize = new Sequelize(
  process.env.DB_NAME || "access_governance",
  process.env.DB_USER || "root",
  process.env.DB_PASSWORD || "",
  {
    host: process.env.DB_HOST || "localhost",
    port: process.env.DB_PORT || 3306,
    dialect: "mysql",

    logging: process.env.NODE_ENV === "development" ? console.log : false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
  }
);

// Test connection
const testConnection = async () => {
  try {
    await sequelize.authenticate();
    console.log("✅ Database connection established successfully");
    return true;
  } catch (error) {
    console.error("❌ Unable to connect to database:", error.message);

    // Provide helpful error messages
    if (error.message.includes("ECONNREFUSED")) {
      console.error("   → Check if MySQL is running");
      console.error("   → Verify DB_HOST and DB_PORT in .env file");
    } else if (error.message.includes("Access denied")) {
      console.error("   → Check DB_USER and DB_PASSWORD in .env file");
    } else if (error.message.includes("Unknown database")) {
      console.error(
        "   → Database doesn't exist. Create it with: CREATE DATABASE access_governance;"
      );
    } else if (error.message.includes("ENOENT") || !process.env.DB_NAME) {
      console.error("   → .env file might be missing or incomplete");
      console.error("   → Create .env file with database configuration");
    }

    throw error; // Re-throw so server can handle it
  }
};

module.exports = { sequelize, testConnection };

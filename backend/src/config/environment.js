const dotenv = require("dotenv");
const path = require("path");

dotenv.config({ path: path.join(__dirname, "../../.env") });

const environment = {
  //server
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: parseInt(process.env.PORT, 10) || 5000,

  //Database
  MONGODB_URI: process.env.MONGODB_URI,

  //JWT
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",

  //Security
  BCRYPT_ROUNDS: parseInt(process.env.BCRYPT_ROUNDS, 10) || 10,

  //Frontend
  CLIENT_URL: process.env.CLIENT_URL || "http://localhost:5173",
  // Comma-separated list of allowed CORS origins (overrides CLIENT_URL if present)
  CORS_ALLOWED_ORIGINS: process.env.CORS_ALLOWED_ORIGINS
    ? process.env.CORS_ALLOWED_ORIGINS.split(",").map((s) => s.trim())
    : [process.env.CLIENT_URL || "http://localhost:5173"],

  // Password Reset
  PASSWORD_RESET_EXPIRES_IN:
    parseInt(process.env.PASSWORD_RESET_EXPIRES_IN, 10) || 3600,

  // Email
  SMTP_HOST: process.env.SMTP_HOST,
  SMTP_PORT: parseInt(process.env.SMTP_PORT, 10) || 587,
  SMTP_USER: process.env.SMTP_USER,
  SMTP_PASS: process.env.SMTP_PASS,

  //Validation
  isProduction: process.env.NODE_ENV === "production",
  isDevelopment: process.env.NODE_ENV === "development",
};

//Validate required variables
if (!environment.JWT_SECRET) {
  throw new Error("JWT_SECRET is required in environment variables");
}

if (!environment.MONGODB_URI) {
  throw new Error("MONGODB_URI is required in environment variables");
}

module.exports = environment;

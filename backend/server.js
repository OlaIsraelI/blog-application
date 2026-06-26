process.on("uncaughtException", (err) => {
  console.error("UNCAUGHT EXCEPTION! Shutting down...");
  console.error(err.name, err.message, err.stack);
  process.exit(1);
});

const dotenv = require("dotenv");
dotenv.config({ path: "./.env" });

const app = require("./src/app.js");
const database = require("./src/config/database.js");
const environment = require("./src/config/environment.js");
const logger = require("./src/config/logger.js");

// Connect to database
database.connect();

const server = app.listen(environment.PORT, () => {
  logger.info(`Server is running on http://localhost:${environment.PORT}`);
  logger.info(`Environment: ${environment.NODE_ENV}`);
});

// Handle unhandled promise rejections
process.on("unhandledRejection", (err) => {
  logger.error("UNHANDLED REJECTION!");
  logger.error(err.name, err.message);
  server.close(() => {
    process.exit(1);
  });
});

// Graceful shutdown on SIGTERM
process.on("SIGTERM", () => {
  logger.info("SIGTERM received. Shutting down gracefully");
  server.close(() => {
    logger.info("Process terminated");
  });
});

// Graceful shutdown on Ctrl+C (SIGINT)
process.on("SIGINT", () => {
  logger.info("SIGINT received. Shutting down gracefully");
  server.close(() => {
    logger.info("Process terminated");
    process.exit(0);
  });
});

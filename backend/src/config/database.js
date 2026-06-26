const mongoose = require("mongoose");
const environment = require("./environment");
const logger = require("./logger");

class Database {
  constructor() {
    this.isConnected = false;
  }

  async connect() {
    if (this.isConnected) {
      logger.info("Database already connected");
      return;
    }

    try {
      // Simplified options - useNewUrlParser and useUnifiedTopology are now defaults
      const mongooseOptions = {
        autoIndex: environment.isDevelopment,
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
        family: 4,
      };

      await mongoose.connect(environment.MONGODB_URI, mongooseOptions);

      this.isConnected = true;
      logger.info(
        `MongoDB connected successfully (${environment.NODE_ENV} mode)`,
      );

      mongoose.connection.on("error", (err) => {
        logger.error("MongoDB connection error:", err);
        this.isConnected = false;
      });

      mongoose.connection.on("disconnected", () => {
        logger.warn("MongoDB disconnected");
        this.isConnected = false;
      });
    } catch (error) {
      logger.error("MongoDB connection failed:", error);
      throw error;
    }
  }

  async disconnect() {
    if (!this.isConnected) return;

    await mongoose.disconnect();
    this.isConnected = false;
    logger.info("MongoDB disconnected");
  }
}

module.exports = new Database();

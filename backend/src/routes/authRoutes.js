const express = require("express");
const authController = require("../controllers/authController");
const authMiddleware = require("../middleware/auth");
const validate = require("../validations/validate");
const {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} = require("../validations/authValidation");

const router = express.Router();

// Public routes
router.post("/register", validate(registerSchema), authController.register);
router.post("/login", validate(loginSchema), authController.login);

// Password reset routes (public)
router.post(
  "/forgot-password",
  validate(forgotPasswordSchema),
  authController.forgotPassword,
);
router.post(
  "/reset-password",
  validate(resetPasswordSchema),
  authController.resetPassword,
);

// Protected routes (require authentication)
router.get("/me", authMiddleware.protect, authController.getMe);
router.patch(
  "/change-password",
  authMiddleware.protect,
  authController.changePassword,
);
router.patch(
  "/update-profile",
  authMiddleware.protect,
  authController.updateProfile,
);

module.exports = router;

const User = require("../models/User");
const bcrypt = require("bcryptjs");
const environment = require("../config/environment");
const AppError = require("../utils/AppError");
const catchAsync = require("../utils/catchAsync");
const { generateToken } = require("../services/tokenService");
const PasswordResetToken = require("../models/PasswordResetToken");
const { generateResetToken } = require("../services/tokenService");
const { sendPasswordResetEmail } = require("../services/emailService");
const crypto = require("crypto");

// ============ REGISTER ============
exports.register = catchAsync(async (req, res, next) => {
  // Defensive: ensure req.body is defined to avoid destructuring errors
  if (!req.body || Object.keys(req.body).length === 0) {
    return next(new AppError("Request body is missing or invalid", 400));
  }

  const { name, email, password } = req.body;

  console.log("Registration attempt:", email);
  console.log("Password received length:", password?.length);

  if (!password || password.length < 8) {
    return next(new AppError("Password must be at least 8 characters", 400));
  }

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    return next(new AppError("User with that email already exists", 400));
  }

  const hashedPassword = await bcrypt.hash(password, environment.BCRYPT_ROUNDS);
  console.log("Hashed password generated");

  const user = await User.create({
    name,
    email,
    password: hashedPassword,
  });

  console.log("User created with ID:", user._id);

  const token = generateToken(user._id);
  user.password = undefined;

  res.status(201).json({
    status: "success",
    token,
    data: { user },
  });
});

// ============ LOGIN ============
exports.login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;

  console.log("Login attempt for:", email);

  if (!email || !password) {
    return next(new AppError("Please provide email and password", 400));
  }

  const user = await User.findOne({ email }).select("+password");

  if (!user) {
    console.log("User not found");
    return next(new AppError("Invalid email or password", 401));
  }

  console.log("User found, comparing passwords");

  const isMatch = await bcrypt.compare(password, user.password);
  console.log("Password match:", isMatch);

  if (!isMatch) {
    console.log("Invalid password");
    return next(new AppError("Invalid email or password", 401));
  }

  console.log("Login successful");

  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  const token = generateToken(user._id);
  user.password = undefined;

  res.status(200).json({
    status: "success",
    token,
    data: { user },
  });
});

// ============ GET CURRENT USER ============
exports.getMe = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user.id);

  res.status(200).json({
    status: "success",
    data: { user },
  });
});

// ============ FORGOT PASSWORD ============
exports.forgotPassword = catchAsync(async (req, res, next) => {
  const { email } = req.body;

  if (!email) {
    return next(new AppError("Please provide an email address", 400));
  }

  const user = await User.findOne({ email });

  if (!user) {
    return next(new AppError("No user found with that email address", 404));
  }

  const resetToken = generateResetToken();

  const hashedToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  const expiresAt = new Date();
  expiresAt.setSeconds(
    expiresAt.getSeconds() + environment.PASSWORD_RESET_EXPIRES_IN,
  );

  await PasswordResetToken.create({
    userId: user._id,
    token: hashedToken,
    expiresAt,
  });

  await sendPasswordResetEmail(user.email, resetToken);

  res.status(200).json({
    status: "success",
    message: "Password reset email sent. Please check your inbox.",
  });
});

// ============ RESET PASSWORD ============
exports.resetPassword = catchAsync(async (req, res, next) => {
  const { token, password, confirmPassword } = req.body;

  if (!token || !password || !confirmPassword) {
    return next(
      new AppError("Please provide token, password, and confirmPassword", 400),
    );
  }

  if (password !== confirmPassword) {
    return next(new AppError("Passwords do not match", 400));
  }

  if (password.length < 8) {
    return next(new AppError("Password must be at least 8 characters", 400));
  }

  const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

  const resetTokenDoc = await PasswordResetToken.findOne({
    token: hashedToken,
    used: false,
    expiresAt: { $gt: new Date() },
  });

  if (!resetTokenDoc) {
    return next(new AppError("Invalid or expired reset token", 400));
  }

  const user = await User.findById(resetTokenDoc.userId);

  if (!user) {
    return next(new AppError("User not found", 404));
  }

  const hashedPassword = await bcrypt.hash(password, environment.BCRYPT_ROUNDS);
  user.password = hashedPassword;
  user.passwordChangedAt = new Date();
  await user.save();

  resetTokenDoc.used = true;
  await resetTokenDoc.save();

  const newToken = generateToken(user._id);
  user.password = undefined;

  res.status(200).json({
    status: "success",
    message: "Password reset successful",
    token: newToken,
    data: { user },
  });
});

// ============ CHANGE PASSWORD (Authenticated User) ============
exports.changePassword = catchAsync(async (req, res, next) => {
  const { currentPassword, newPassword, confirmNewPassword } = req.body;

  if (!currentPassword || !newPassword || !confirmNewPassword) {
    return next(new AppError("Please provide all password fields", 400));
  }

  if (newPassword !== confirmNewPassword) {
    return next(new AppError("New passwords do not match", 400));
  }

  if (newPassword.length < 8) {
    return next(
      new AppError("New password must be at least 8 characters", 400),
    );
  }

  const user = await User.findById(req.user.id).select("+password");

  if (!user) {
    return next(new AppError("User not found", 404));
  }

  const isMatch = await bcrypt.compare(currentPassword, user.password);

  if (!isMatch) {
    return next(new AppError("Current password is incorrect", 401));
  }

  const hashedPassword = await bcrypt.hash(
    newPassword,
    environment.BCRYPT_ROUNDS,
  );
  user.password = hashedPassword;
  user.passwordChangedAt = new Date();
  await user.save();

  res.status(200).json({
    status: "success",
    message: "Password changed successfully",
  });
});

// ============ UPDATE PROFILE (Authenticated User) ============
exports.updateProfile = catchAsync(async (req, res, next) => {
  const { name, bio } = req.body;

  //only allow updating name and bio (email is protected)
  const updateData = {};
  if (name) updateData.name = name;
  if (bio !== undefined) updateData.bio = bio;

  const user = await User.findByIdAndUpdate(req.user.id, updateData, {
    new: true,
    runValidators: true,
  });

  if (!user) {
    return next(new AppError("User not found", 404));
  }

  res.status(200).json({
    status: "Success",
    data: { user },
  });
});

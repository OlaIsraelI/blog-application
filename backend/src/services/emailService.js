const environment = require("../config/environment");

const sendPasswordResetEmail = async (email, resetToken) => {
  const resetUrl = `${environment.CLIENT_URL}/reset-password?token=${resetToken}`;

  console.log("Password Reset Email:");
  console.log("To:", email);
  console.log("Reset URL:", resetUrl);
  console.log("Token:", resetToken);
  console.log("------------------------------");

  return true;
};

const sendEmailVerificationEmail = async (email, verificationToken) => {
  const verifyUrl = `${environment.CLIENT_URL}/verify-email?token=${verificationToken}`;

  console.log("Email verification:");
  console.log("To:", email);
  console.log("Verify URL:", verifyUrl);
  console.log("------------------------------");

  return true;
};

module.exports = {
  sendPasswordResetEmail,
  sendEmailVerificationEmail,
};

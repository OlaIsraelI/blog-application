const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const environment = require('../config/environment');

// JWT token for authentication
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, environment.JWT_SECRET, {
    expiresIn: environment.JWT_EXPIRES_IN
  });
};

const verifyToken = (token) => {
  return jwt.verify(token, environment.JWT_SECRET);
};

// Generate random reset token
const generateResetToken = () => {
  return crypto.randomBytes(32).toString('hex');
};

module.exports = { 
  generateToken, 
  verifyToken, 
  generateResetToken 
};
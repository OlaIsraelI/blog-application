const AppError = require("../utils/AppError");

// Generic validator middleware factory for Joi schemas
module.exports = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body || {}, {
    abortEarly: false,
    allowUnknown: false,
    stripUnknown: true,
  });

  if (error) {
    const message = error.details.map((d) => d.message).join(", ");
    return next(new AppError(message, 400));
  }

  next();
};

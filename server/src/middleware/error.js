const mongoose = require('mongoose');
const env = require('../config/env');
const logger = require('../utils/logger');

function notFound(req, res) {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}`, errors: [] });
}

function errorHandler(err, req, res, _next) {
  let status = err.status || 500;
  let message = err.message;
  let errors = err.errors || [];

  if (err instanceof mongoose.Error.ValidationError) {
    status = 400;
    message = 'Validation failed';
    errors = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
  } else if (err instanceof mongoose.Error.CastError) {
    status = 400;
    message = `Invalid ${err.path}`;
  } else if (err.code === 11000) {
    status = 409;
    message = 'A record with those details already exists';
  } else if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Malformed JSON body';
  } else if (err.type === 'entity.too.large') {
    status = 413;
    message = 'Request body too large';
  }

  if (status >= 500) {
    logger.error({ err }, 'Unhandled error');
    if (env.nodeEnv === 'production') message = 'Internal server error';
  }
  res.status(status).json({ success: false, message, errors });
}

module.exports = { notFound, errorHandler };

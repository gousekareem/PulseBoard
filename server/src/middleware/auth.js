const jwt = require('jsonwebtoken');
const env = require('../config/env');
const User = require('../models/User');
const AppError = require('../utils/AppError');

const COOKIE = 'pb_token';

async function requireAuth(req, _res, next) {
  const token = req.cookies?.[COOKIE];
  if (!token) throw AppError.unauthorized();
  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret);
  } catch {
    throw AppError.unauthorized('Session expired, please log in again');
  }
  const user = await User.findById(payload.sub);
  if (!user) throw AppError.unauthorized();
  req.user = user;
  next();
}

const requireRole =
  (...roles) =>
  (req, _res, next) => {
    if (!roles.includes(req.user.role)) throw AppError.forbidden();
    next();
  };

module.exports = { requireAuth, requireRole, COOKIE };

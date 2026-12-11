const jwt = require('jsonwebtoken');
const authService = require('../services/authService');
const env = require('../config/env');
const { COOKIE } = require('../middleware/auth');

const baseCookie = () => ({ httpOnly: true, sameSite: 'lax', secure: env.cookieSecure });

// Cookie lifetime always matches the token's own expiry (JWT_EXPIRES_IN), so the two can never drift apart.
function setSession(res, user) {
  const token = authService.signToken(user);
  const { exp } = jwt.decode(token);
  res.cookie(COOKIE, token, { ...baseCookie(), maxAge: exp * 1000 - Date.now() });
}

exports.register = async (req, res) => {
  const user = await authService.register(req.valid.body);
  setSession(res, user);
  res.status(201).json({ success: true, data: user.toSafeJSON() });
};

exports.login = async (req, res) => {
  const user = await authService.login(req.valid.body);
  setSession(res, user);
  res.json({ success: true, data: user.toSafeJSON() });
};

exports.logout = (_req, res) => {
  res.clearCookie(COOKIE, baseCookie());
  res.json({ success: true, data: null });
};

exports.me = (req, res) => res.json({ success: true, data: req.user.toSafeJSON() });

exports.users = async (_req, res) => {
  const User = require('../models/User');
  const users = await User.find().select('name email role').sort({ name: 1 }).lean();
  res.json({ success: true, data: users.map((u) => ({ id: u._id, name: u.name, email: u.email, role: u.role })) });
};

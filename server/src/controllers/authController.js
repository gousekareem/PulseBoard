const authService = require('../services/authService');
const env = require('../config/env');
const { COOKIE } = require('../middleware/auth');

const cookieOpts = () => ({
  httpOnly: true,
  sameSite: 'lax',
  secure: env.nodeEnv === 'production',
  maxAge: 7 * 24 * 3600 * 1000,
});

exports.register = async (req, res) => {
  const user = await authService.register(req.valid.body);
  res.cookie(COOKIE, authService.signToken(user), cookieOpts());
  res.status(201).json({ success: true, data: user.toSafeJSON() });
};

exports.login = async (req, res) => {
  const user = await authService.login(req.valid.body);
  res.cookie(COOKIE, authService.signToken(user), cookieOpts());
  res.json({ success: true, data: user.toSafeJSON() });
};

exports.logout = (_req, res) => {
  res.clearCookie(COOKIE, { ...cookieOpts(), maxAge: undefined });
  res.json({ success: true, data: null });
};

exports.me = (req, res) => res.json({ success: true, data: req.user.toSafeJSON() });

exports.users = async (_req, res) => {
  const User = require('../models/User');
  const users = await User.find().select('name email role').sort({ name: 1 }).lean();
  res.json({ success: true, data: users.map((u) => ({ id: u._id, name: u.name, email: u.email, role: u.role })) });
};

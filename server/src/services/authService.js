const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const User = require('../models/User');
const AppError = require('../utils/AppError');

const COST = process.env.NODE_ENV === 'test' ? 4 : 12;

async function register({ name, email, password }) {
  if (await User.exists({ email })) throw AppError.conflict('Email is already registered');
  // First user becomes admin so a fresh install is usable.
  const role = (await User.countDocuments()) === 0 ? 'admin' : 'member';
  const passwordHash = await bcrypt.hash(password, COST);
  return User.create({ name, email, passwordHash, role });
}

async function login({ email, password }) {
  const user = await User.findOne({ email }).select('+passwordHash');
  const ok = user && (await bcrypt.compare(password, user.passwordHash));
  if (!ok) throw AppError.unauthorized('Invalid email or password');
  return user;
}

const signToken = (user) => jwt.sign({ sub: user._id.toString(), role: user.role }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });

module.exports = { register, login, signToken };

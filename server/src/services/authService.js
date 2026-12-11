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

// Compared against when the email is unknown so login takes the same time either way (no account enumeration by timing).
const DUMMY_HASH = bcrypt.hashSync('pulseboard-timing-equaliser', COST);

async function login({ email, password }) {
  const user = await User.findOne({ email }).select('+passwordHash');
  const passwordOk = await bcrypt.compare(password, user ? user.passwordHash : DUMMY_HASH);
  const ok = Boolean(user) && passwordOk;
  if (!ok) throw AppError.unauthorized('Invalid email or password');
  return user;
}

const signToken = (user) =>
  jwt.sign({ sub: user._id.toString(), role: user.role }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });

module.exports = { register, login, signToken };

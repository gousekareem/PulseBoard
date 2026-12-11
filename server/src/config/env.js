require('dotenv').config({ quiet: true });

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/pulseboard',
  jwtSecret: process.env.JWT_SECRET || 'dev-only-secret-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  // Number of reverse proxies in front of the API (nginx in Docker = 1). Needed for correct client IPs / rate limiting.
  trustProxy:
    process.env.TRUST_PROXY !== undefined
      ? Number(process.env.TRUST_PROXY)
      : process.env.NODE_ENV === 'production'
        ? 1
        : 0,
  // Secure cookies need HTTPS; set COOKIE_SECURE=false to run the production build over plain http://localhost.
  cookieSecure:
    process.env.COOKIE_SECURE !== undefined
      ? process.env.COOKIE_SECURE === 'true'
      : process.env.NODE_ENV === 'production',
};

// Refuse the built-in dev secret and obvious placeholders (e.g. copied from .env.example or the README) in production.
const PLACEHOLDER_SECRET = /^(dev-only|change-me|changeme|replace[_-]?with|your[_-]?secret)/i;
if (env.nodeEnv === 'production' && PLACEHOLDER_SECRET.test(env.jwtSecret)) {
  throw new Error('JWT_SECRET must be set to a long random value in production (placeholder values are rejected)');
}

module.exports = env;

const app = require('./app');
const env = require('./config/env');
const { connectDB } = require('./config/db');
const logger = require('./utils/logger');

(async () => {
  try {
    await connectDB();
    const server = app.listen(env.port, () => logger.info(`API listening on :${env.port}`));
    const shutdown = () => server.close(() => process.exit(0));
    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (err) {
    logger.error({ err }, 'Failed to start');
    process.exit(1);
  }
})();

const app = require('./app');
const { connectDatabase, sequelize } = require('./config/database');
const { seedHostelData } = require('./services/seedService');
const logger = require('./utils/logger');

const port = Number(process.env.PORT || 5000);
let server;

async function start() {
  await connectDatabase();
  server = app.listen(port, () => logger.info(`Hostel API listening on port ${port}`));
}

async function shutdown(signal) {
  logger.info(`${signal} received; closing Hostel API`);
  if (server) await new Promise((resolve) => server.close(resolve));
  await sequelize.close();
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

start().catch((error) => {
  logger.error('Unable to start Hostel API', { message: error.message, stack: error.stack });
  process.exit(1);
});

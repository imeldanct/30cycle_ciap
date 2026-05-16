/* eslint-disable no-extend-native */
if (typeof BigInt !== 'undefined') {
  BigInt.prototype.toJSON = function toJSON() {
    return this.toString();
  };
}

require('dotenv').config();
const http = require('http');
const app = require('./app');
const { env, assertEnv } = require('./config/env');
const { connectPrisma, disconnectPrisma } = require('./config/db');
const { connectRedis, disconnectRedis } = require('./config/redis');
const logger = require('./utils/logger');
const { registerCronJobs } = require('./jobs/scheduler');

assertEnv();

const server = http.createServer(app);

async function start() {
  await connectPrisma();
  connectRedis();

  registerCronJobs({
    prisma: require('./config/db').prisma,
  });

  server.listen(env.PORT, () => {
    logger.info(`CIAP API listening on port ${env.PORT} (${env.NODE_ENV})`);
  });
}

start().catch((err) => {
  logger.error('Failed to start server', err);
  process.exit(1);
});

async function shutdown(signal) {
  logger.info(`${signal} received, shutting down`);
  server.close(async () => {
    await disconnectPrisma();
    await disconnectRedis();
    process.exit(0);
  });
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

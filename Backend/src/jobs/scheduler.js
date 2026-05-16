const cron = require('node-cron');
const logger = require('../utils/logger');
const { runIngestAllUsers } = require('./ingestAll.job');
const { runScoreAllUsers } = require('./scoreAll.job');
const { ingestAllForUser } = require('../modules/ingestion/ingestion.service');

function registerCronJobs({ prisma }) {
  if (process.env.NODE_ENV === 'test' || process.env.DISABLE_CRON === '1') {
    logger.info('Cron jobs disabled');
    return;
  }

  cron.schedule(
    '0 */6 * * *',
    async () => {
      logger.info('Cron: ingest all users');
      try {
        await runIngestAllUsers(prisma, ingestAllForUser);
      } catch (e) {
        logger.error('Cron ingest job error', { message: e.message });
      }
    },
    { timezone: 'Africa/Lagos' },
  );

  cron.schedule(
    '0 2 * * *',
    async () => {
      logger.info('Cron: score all users');
      try {
        await runScoreAllUsers(prisma);
      } catch (e) {
        logger.error('Cron score job error', { message: e.message });
      }
    },
    { timezone: 'Africa/Lagos' },
  );

  logger.info('Cron jobs registered');
}

module.exports = { registerCronJobs };

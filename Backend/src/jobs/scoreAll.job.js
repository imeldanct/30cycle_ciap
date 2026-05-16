const logger = require('../utils/logger');
const scoreService = require('../modules/ml-scoring/scoreService');

async function runScoreAllUsers(prisma) {
  const users = await prisma.user.findMany({
    where: { role: 'creator', is_active: true },
    select: { id: true },
  });
  for (const u of users) {
    const m = await prisma.platformMetric.count({ where: { user_id: u.id } });
    if (!m) continue;
    try {
      // eslint-disable-next-line no-await-in-loop
      await scoreService.computeScore(u.id);
      logger.info('Scheduled score computed', { userId: u.id });
    } catch (e) {
      logger.warn('Scheduled score failed', { userId: u.id, message: e.message });
    }
  }
}

module.exports = { runScoreAllUsers };

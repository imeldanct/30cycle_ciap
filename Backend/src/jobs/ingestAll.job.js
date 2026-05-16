const logger = require('../utils/logger');

async function runIngestAllUsers(prisma, ingestAllForUser) {
  const users = await prisma.user.findMany({
    where: { role: 'creator', is_active: true },
    select: { id: true },
  });
  for (const u of users) {
    const n = await prisma.connectedPlatform.count({
      where: { user_id: u.id, is_active: true },
    });
    if (!n) continue;
    try {
      // eslint-disable-next-line no-await-in-loop
      await ingestAllForUser(u.id);
      logger.info('Scheduled ingest completed', { userId: u.id });
    } catch (e) {
      logger.warn('Scheduled ingest failed', { userId: u.id, message: e.message });
    }
  }
}

module.exports = { runIngestAllUsers };

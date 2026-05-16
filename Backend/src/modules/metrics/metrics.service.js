const { prisma } = require('../../config/db');

async function history(userId, platformId, { limit = 30 } = {}) {
  const cp = await prisma.connectedPlatform.findFirst({
    where: { id: platformId, user_id: userId },
  });
  if (!cp) {
    const err = new Error('Platform not found');
    err.statusCode = 404;
    throw err;
  }
  const take = Math.min(Number(limit) || 30, 200);
  return prisma.platformMetric.findMany({
    where: { platform_id: platformId },
    orderBy: { snapshot_date: 'desc' },
    take,
  });
}

async function latest(userId, platformId) {
  const cp = await prisma.connectedPlatform.findFirst({
    where: { id: platformId, user_id: userId },
  });
  if (!cp) {
    const err = new Error('Platform not found');
    err.statusCode = 404;
    throw err;
  }
  return prisma.platformMetric.findFirst({
    where: { platform_id: platformId },
    orderBy: { snapshot_date: 'desc' },
  });
}

module.exports = { history, latest };

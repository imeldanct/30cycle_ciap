const { prisma } = require('../../config/db');
const { env } = require('../../config/env');

async function publicProfile(creatorId) {
  const user = await prisma.user.findFirst({
    where: { id: creatorId, is_public: true, role: 'creator', is_active: true },
    select: {
      id: true,
      display_name: true,
      bio: true,
      category: true,
      location: true,
      connected_platforms: {
        where: { is_active: true },
        select: { platform: true, platform_username: true },
      },
    },
  });
  if (!user) {
    const err = new Error('Profile not found');
    err.statusCode = 404;
    throw err;
  }
  const score = await prisma.influenceScore.findFirst({
    where: { user_id: creatorId },
    orderBy: { computed_at: 'desc' },
  });
  const latestMetrics = await prisma.platformMetric.findMany({
    where: { user_id: creatorId },
    orderBy: { snapshot_date: 'desc' },
    take: 10,
  });
  return { user, influenceScore: score, recentMetricsSample: latestMetrics };
}

async function publicContent(creatorId, { limit = 6 } = {}) {
  const user = await prisma.user.findFirst({
    where: { id: creatorId, is_public: true, is_active: true },
  });
  if (!user) {
    const err = new Error('Profile not found');
    err.statusCode = 404;
    throw err;
  }
  return prisma.contentItem.findMany({
    where: { user_id: creatorId },
    orderBy: { engagement_rate: 'desc' },
    take: Math.min(Number(limit) || 6, 20),
  });
}

async function setVisibility(userId, isPublic) {
  return prisma.user.update({
    where: { id: userId },
    data: { is_public: !!isPublic },
    select: { id: true, is_public: true },
  });
}

async function shareLink(userId) {
  const base = env.FRONTEND_URL.replace(/\/$/, '');
  return { url: `${base}/creator/${userId}` };
}

module.exports = { publicProfile, publicContent, setVisibility, shareLink };

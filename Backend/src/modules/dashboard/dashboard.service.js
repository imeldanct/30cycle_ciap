const { prisma } = require('../../config/db');
const { getRedis, isRedisReady } = require('../../config/redis');

function periodDays(period) {
  if (period === '7d') return 7;
  if (period === '90d') return 90;
  return 30;
}

async function getCached(key, factory, ttlSec = 300) {
  if (isRedisReady()) {
    const redis = getRedis();
    const hit = await redis.get(key);
    if (hit) return JSON.parse(hit);
    const data = await factory();
    await redis.setex(key, ttlSec, JSON.stringify(data));
    return data;
  }
  return factory();
}

async function dashboardSummary(userId, period) {
  const days = periodDays(period);
  const since = new Date();
  since.setDate(since.getDate() - days);

  return getCached(
    `dashboard:${userId}:${period}`,
    async () => {
      const metrics = await prisma.platformMetric.findMany({
        where: { user_id: userId, snapshot_date: { gte: since } },
        orderBy: { snapshot_date: 'asc' },
      });
      const latestByPlatform = new Map();
      for (const m of metrics) {
        const k = m.platform_id;
        const cur = latestByPlatform.get(k);
        if (!cur || m.snapshot_date > cur.snapshot_date) {
          latestByPlatform.set(k, m);
        }
      }
      let totalFollowers = 0n;
      let totalViews = 0n;
      let sumEng = 0;
      let nEng = 0;
      let sumGrowth = 0;
      let nGrowth = 0;
      for (const m of latestByPlatform.values()) {
        totalFollowers += m.followers;
        totalViews += m.total_views;
        if (m.avg_engagement_rate != null) {
          sumEng += Number(m.avg_engagement_rate);
          nEng += 1;
        }
        if (m.growth_rate != null) {
          sumGrowth += Number(m.growth_rate);
          nGrowth += 1;
        }
      }
      return {
        period,
        totalFollowers: totalFollowers.toString(),
        totalViews: totalViews.toString(),
        engagementRate: nEng ? Math.round((sumEng / nEng) * 100) / 100 : null,
        growthRate: nGrowth ? Math.round((sumGrowth / nGrowth) * 1000) / 1000 : null,
      };
    },
    300,
  );
}

async function platformsBreakdown(userId) {
  const rows = await prisma.connectedPlatform.findMany({
    where: { user_id: userId, is_active: true },
  });
  const out = [];
  for (const cp of rows) {
    const latest = await prisma.platformMetric.findFirst({
      where: { platform_id: cp.id },
      orderBy: { snapshot_date: 'desc' },
    });
    out.push({
      platform: cp.platform,
      platformId: cp.id,
      username: cp.platform_username,
      metrics: latest,
    });
  }
  return out;
}

async function platformSummary(userId, platformId) {
  const cp = await prisma.connectedPlatform.findFirst({
    where: { id: platformId, user_id: userId },
  });
  if (!cp) {
    const err = new Error('Platform not found');
    err.statusCode = 404;
    throw err;
  }
  const latest = await prisma.platformMetric.findFirst({
    where: { platform_id: platformId },
    orderBy: { snapshot_date: 'desc' },
  });
  return { platform: cp.platform, connected: cp, latest };
}

async function topContent(userId, { limit = 10, metric = 'views' } = {}) {
  const order =
    metric === 'engagement'
      ? { engagement_rate: 'desc' }
      : { views: 'desc' };
  return prisma.contentItem.findMany({
    where: { user_id: userId },
    orderBy: order,
    take: Math.min(Number(limit) || 10, 50),
  });
}

async function growthSeries(userId, { period = '30d', platform } = {}) {
  const days = periodDays(period);
  const since = new Date();
  since.setDate(since.getDate() - days);
  const where = { user_id: userId, snapshot_date: { gte: since } };
  if (platform) where.platform = platform;
  const rows = await prisma.platformMetric.findMany({
    where,
    orderBy: { snapshot_date: 'asc' },
  });
  return rows.map((r) => ({
    date: r.snapshot_date,
    followers: r.followers.toString(),
    views: r.total_views.toString(),
    platform: r.platform,
  }));
}

async function engagementTrend(userId, { period = '30d' } = {}) {
  const days = periodDays(period);
  const since = new Date();
  since.setDate(since.getDate() - days);
  const rows = await prisma.platformMetric.findMany({
    where: { user_id: userId, snapshot_date: { gte: since } },
    orderBy: { snapshot_date: 'asc' },
  });
  return rows.map((r) => ({
    date: r.snapshot_date,
    platform: r.platform,
    avgEngagementRate: r.avg_engagement_rate != null ? Number(r.avg_engagement_rate) : null,
  }));
}

module.exports = {
  dashboardSummary,
  platformsBreakdown,
  platformSummary,
  topContent,
  growthSeries,
  engagementTrend,
};

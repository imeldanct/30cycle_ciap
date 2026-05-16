const { prisma } = require('../../config/db');
const { getRedis, isRedisReady } = require('../../config/redis');
const {
  normalizeEngagement,
  normalizeGrowth,
  normalizeConsistency,
  normalizeAudienceQuality,
  clamp,
} = require('./normalizers');

async function aggregateCommentLikeRatio(userId) {
  const rows = await prisma.contentItem.findMany({
    where: { user_id: userId, likes: { gt: 0 } },
    select: { likes: true, comments: true },
    take: 200,
  });
  if (!rows.length) return 0.02;
  let sum = 0;
  for (const r of rows) {
    sum += r.comments / Math.max(r.likes, 1);
  }
  return sum / rows.length;
}

async function latestMetricsForUser(userId) {
  const platforms = await prisma.connectedPlatform.findMany({
    where: { user_id: userId, is_active: true },
  });
  const metrics = [];
  for (const p of platforms) {
    // eslint-disable-next-line no-await-in-loop
    const m = await prisma.platformMetric.findFirst({
      where: { platform_id: p.id },
      orderBy: { snapshot_date: 'desc' },
    });
    if (m) metrics.push(m);
  }
  return metrics;
}

async function latestAudienceForUser(userId) {
  return prisma.audienceSnapshot.findMany({
    where: { user_id: userId },
    orderBy: { snapshot_date: 'desc' },
    take: 5,
  });
}

async function computeScore(userId) {
  const metrics = await latestMetricsForUser(userId);
  if (!metrics.length) {
    const err = new Error('No platform metrics available for scoring');
    err.statusCode = 400;
    err.code = 'NO_METRICS';
    throw err;
  }
  let sumEng = 0;
  let sumGrowth = 0;
  let sumPostFreq = 0;
  let n = 0;
  for (const m of metrics) {
    if (m.avg_engagement_rate != null) {
      sumEng += Number(m.avg_engagement_rate);
      n += 1;
    }
    if (m.growth_rate != null) sumGrowth += Number(m.growth_rate);
    if (m.post_frequency != null) sumPostFreq += Number(m.post_frequency);
  }
  const avgEng = n ? sumEng / n : null;
  const avgGrowth = metrics.length ? sumGrowth / metrics.length : null;
  const avgPostFreq = metrics.length ? sumPostFreq / metrics.length : null;

  const ratio = await aggregateCommentLikeRatio(userId);
  const E = normalizeEngagement(avgEng);
  const G = normalizeGrowth(avgGrowth);
  const C = normalizeConsistency(avgPostFreq);
  const A = normalizeAudienceQuality(ratio);

  const total = clamp(E * 0.4 + G * 0.3 + C * 0.2 + A * 0.1, 0, 100);

  const row = await prisma.influenceScore.create({
    data: {
      user_id: userId,
      total_score: total,
      engagement_component: E,
      growth_component: G,
      consistency_component: C,
      audience_quality_component: A,
      metadata: {
        avgEngagementInput: avgEng,
        avgGrowthInput: avgGrowth,
        avgPostFrequencyInput: avgPostFreq,
        commentLikeRatio: ratio,
      },
    },
  });

  if (isRedisReady()) {
    await getRedis().del(`score:${userId}`);
  }

  return row;
}

async function getCachedScoreMe(userId) {
  if (isRedisReady()) {
    const hit = await getRedis().get(`score:${userId}`);
    if (hit) return JSON.parse(hit);
  }
  const latest = await prisma.influenceScore.findFirst({
    where: { user_id: userId },
    orderBy: { computed_at: 'desc' },
  });
  if (!latest) return null;
  if (isRedisReady()) {
    await getRedis().setex(`score:${userId}`, 300, JSON.stringify(latest));
  }
  return latest;
}

async function scoreHistory(userId, { limit = 30 } = {}) {
  return prisma.influenceScore.findMany({
    where: { user_id: userId },
    orderBy: { computed_at: 'desc' },
    take: Math.min(Number(limit) || 30, 100),
  });
}

async function rankCreators({ niche, location, platform, minScore, maxScore, page = 1, limit = 20 } = {}) {
  const take = Math.min(Number(limit) || 20, 50);
  const skip = (Math.max(Number(page) || 1, 1) - 1) * take;

  const userWhere = {
    role: 'creator',
    is_public: true,
    is_active: true,
  };
  if (niche) userWhere.category = { contains: String(niche), mode: 'insensitive' };
  if (location) userWhere.location = { contains: String(location), mode: 'insensitive' };

  const scoresAll = await prisma.influenceScore.findMany({
    orderBy: { computed_at: 'desc' },
    take: 3000,
  });
  const latestByUser = new Map();
  for (const s of scoresAll) {
    if (!latestByUser.has(s.user_id)) latestByUser.set(s.user_id, s);
  }

  const users = await prisma.user.findMany({
    where: userWhere,
    select: { id: true, display_name: true, category: true, location: true },
  });
  const userById = new Map(users.map((u) => [u.id, u]));

  let rows = [...latestByUser.entries()]
    .map(([uid, score]) => ({ user: userById.get(uid), score }))
    .filter((r) => r.user && r.score);

  if (minScore != null) {
    const t = Number(minScore);
    rows = rows.filter((r) => Number(r.score.total_score) >= t);
  }
  if (maxScore != null) {
    const t = Number(maxScore);
    rows = rows.filter((r) => Number(r.score.total_score) <= t);
  }

  if (platform) {
    const withPlat = await prisma.connectedPlatform.findMany({
      where: { platform, is_active: true },
      select: { user_id: true },
    });
    const set = new Set(withPlat.map((p) => p.user_id));
    rows = rows.filter((r) => set.has(r.user.id));
  }

  rows.sort((a, b) => Number(b.score.total_score) - Number(a.score.total_score));
  const paged = rows.slice(skip, skip + take);
  return { items: paged, total: rows.length, page: Number(page) || 1, limit: take };
}

async function breakdown(creatorId) {
  const user = await prisma.user.findFirst({
    where: { id: creatorId, is_public: true, is_active: true, role: 'creator' },
  });
  if (!user) {
    const err = new Error('Creator not found');
    err.statusCode = 404;
    throw err;
  }
  const score = await prisma.influenceScore.findFirst({
    where: { user_id: creatorId },
    orderBy: { computed_at: 'desc' },
  });
  return { user, score };
}

module.exports = {
  computeScore,
  getCachedScoreMe,
  scoreHistory,
  rankCreators,
  breakdown,
};

const { prisma } = require('../../config/db');

async function listContent(userId, { page = 1, limit = 20, platform, type } = {}) {
  const take = Math.min(Number(limit) || 20, 100);
  const skip = (Math.max(Number(page) || 1, 1) - 1) * take;
  const where = { user_id: userId };
  if (platform) where.platform = platform;
  if (type) where.content_type = type;
  const [items, total] = await Promise.all([
    prisma.contentItem.findMany({ where, skip, take, orderBy: { published_at: 'desc' } }),
    prisma.contentItem.count({ where }),
  ]);
  return { items, page: Number(page) || 1, limit: take, total };
}

async function getContent(userId, id) {
  const item = await prisma.contentItem.findFirst({ where: { id, user_id: userId } });
  if (!item) {
    const err = new Error('Not found');
    err.statusCode = 404;
    throw err;
  }
  return item;
}

async function sentimentStub() {
  return { positive: 0.55, neutral: 0.35, negative: 0.1, phase: 2 };
}

async function bestTimes(userId) {
  const items = await prisma.contentItem.findMany({
    where: { user_id: userId, published_at: { not: null } },
    select: { published_at: true, engagement_rate: true },
    take: 500,
  });
  const buckets = {};
  for (const it of items) {
    const d = new Date(it.published_at);
    const key = `${d.getUTCDay()}-${d.getUTCHours()}`;
    buckets[key] = (buckets[key] || 0) + (it.engagement_rate ? Number(it.engagement_rate) : 0);
  }
  const ranked = Object.entries(buckets)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([k]) => {
      const [day, hour] = k.split('-');
      return { dayOfWeek: Number(day), hourUtc: Number(hour) };
    });
  return { recommendations: ranked };
}

async function byType(userId) {
  const items = await prisma.contentItem.findMany({
    where: { user_id: userId },
    select: { content_type: true, views: true, likes: true },
  });
  const map = {};
  for (const it of items) {
    const k = it.content_type;
    if (!map[k]) map[k] = { content_type: k, count: 0, views: 0n, likes: 0 };
    map[k].count += 1;
    map[k].views += it.views;
    map[k].likes += it.likes;
  }
  return Object.values(map).map((r) => ({
    content_type: r.content_type,
    count: r.count,
    views: r.views.toString(),
    likes: r.likes,
  }));
}

module.exports = { listContent, getContent, sentimentStub, bestTimes, byType };

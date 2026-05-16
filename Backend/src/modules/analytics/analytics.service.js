const { prisma } = require('../../config/db');

function mergeAudience(rows) {
  const age = {};
  const loc = {};
  const gen = {};
  const interests = new Set();
  for (const r of rows) {
    if (r.age_distribution && typeof r.age_distribution === 'object') {
      for (const [k, v] of Object.entries(r.age_distribution)) {
        age[k] = (age[k] || 0) + Number(v);
      }
    }
    if (r.location_distribution && typeof r.location_distribution === 'object') {
      for (const [k, v] of Object.entries(r.location_distribution)) {
        loc[k] = (loc[k] || 0) + Number(v);
      }
    }
    if (r.gender_distribution && typeof r.gender_distribution === 'object') {
      for (const [k, v] of Object.entries(r.gender_distribution)) {
        gen[k] = (gen[k] || 0) + Number(v);
      }
    }
    for (const t of r.interest_tags || []) interests.add(t);
  }
  const norm = (o) => {
    const s = Object.values(o).reduce((a, b) => a + b, 0) || 1;
    return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Math.round((v / s) * 1000) / 1000]));
  };
  return {
    age_distribution: norm(age),
    location_distribution: norm(loc),
    gender_distribution: norm(gen),
    interest_tags: [...interests],
  };
}

async function audienceAll(userId) {
  const rows = await prisma.audienceSnapshot.findMany({
    where: { user_id: userId },
    orderBy: { snapshot_date: 'desc' },
    take: 20,
  });
  return mergeAudience(rows);
}

async function audiencePlatform(userId, platformId) {
  const cp = await prisma.connectedPlatform.findFirst({
    where: { id: platformId, user_id: userId },
  });
  if (!cp) {
    const err = new Error('Platform not found');
    err.statusCode = 404;
    throw err;
  }
  const rows = await prisma.audienceSnapshot.findMany({
    where: { user_id: userId, platform_id: platformId },
    orderBy: { snapshot_date: 'desc' },
    take: 5,
  });
  return mergeAudience(rows);
}

async function trends(userId, { period = '30d' } = {}) {
  const days = period === '7d' ? 7 : period === '90d' ? 90 : 30;
  const since = new Date();
  since.setDate(since.getDate() - days);
  const content = await prisma.contentItem.findMany({
    where: { user_id: userId, published_at: { gte: since } },
    orderBy: { engagement_rate: 'desc' },
    take: 5,
  });
  return { trendingContent: content };
}

async function retentionStub() {
  return { message: 'Retention analytics available for connected video platforms', series: [] };
}

async function comparePeriods(userId, { period1 = '7d', period2 = '7d' } = {}) {
  const parse = (p) => (p === '30d' ? 30 : p === '90d' ? 90 : 7);
  const d1 = parse(period1);
  const d2 = parse(period2);
  const end1 = new Date();
  const start1 = new Date();
  start1.setDate(end1.getDate() - d1);
  const end2 = start1;
  const start2 = new Date();
  start2.setDate(end2.getDate() - d2);

  const sumMetrics = async (from, to) => {
    const rows = await prisma.platformMetric.findMany({
      where: { user_id: userId, snapshot_date: { gte: from, lte: to } },
    });
    let views = 0n;
    let followers = 0n;
    for (const r of rows) {
      views += r.total_views;
      followers += r.followers;
    }
    return { views: views.toString(), followers: followers.toString(), samples: rows.length };
  };

  const a = await sumMetrics(start1, end1);
  const b = await sumMetrics(start2, end2);
  return { period1: { ...a, label: period1 }, period2: { ...b, label: period2 } };
}

module.exports = {
  audienceAll,
  audiencePlatform,
  trends,
  retentionStub,
  comparePeriods,
};

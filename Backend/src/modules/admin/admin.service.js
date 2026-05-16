const { prisma } = require('../../config/db');
const { ingestAllForUser } = require('../ingestion/ingestion.service');

async function listUsers({ role, page = 1, limit = 20 } = {}) {
  const take = Math.min(Number(limit) || 20, 100);
  const skip = (Math.max(Number(page) || 1, 1) - 1) * take;
  const where = {};
  if (role) where.role = role;
  const [items, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip,
      take,
      orderBy: { created_at: 'desc' },
      select: {
        id: true,
        email: true,
        role: true,
        is_active: true,
        created_at: true,
        _count: { select: { connected_platforms: true } },
      },
    }),
    prisma.user.count({ where }),
  ]);
  return { items, total, page: Number(page) || 1, limit: take };
}

async function setUserStatus(id, isActive) {
  return prisma.user.update({
    where: { id },
    data: { is_active: isActive },
    select: { id: true, is_active: true },
  });
}

async function globalIngest() {
  const users = await prisma.user.findMany({
    where: { role: 'creator', is_active: true },
    select: { id: true },
  });
  const results = [];
  for (const u of users) {
    const has = await prisma.connectedPlatform.count({
      where: { user_id: u.id, is_active: true },
    });
    if (!has) continue;
    try {
      // eslint-disable-next-line no-await-in-loop
      const r = await ingestAllForUser(u.id);
      results.push({ userId: u.id, ok: true, r });
    } catch (e) {
      results.push({ userId: u.id, ok: false, error: e.message });
    }
  }
  return { triggered: results.length, results };
}

async function platformStats() {
  const [users, creators, campaigns] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { role: 'creator' } }),
    prisma.campaign.count(),
  ]);
  return { totalUsers: users, activeCreators: creators, totalCampaigns: campaigns, apiCallsThisMonth: null };
}

module.exports = { listUsers, setUserStatus, globalIngest, platformStats };

const { prisma } = require('../../config/db');

function assertTransition(current, next) {
  const order = ['draft', 'active', 'completed', 'cancelled'];
  if (next === 'cancelled') return;
  const ci = order.indexOf(current);
  const ni = order.indexOf(next);
  if (ni < ci) {
    const err = new Error('Invalid status transition');
    err.statusCode = 400;
    err.code = 'INVALID_STATUS';
    throw err;
  }
}

async function createCampaign(smeUserId, body) {
  return prisma.campaign.create({
    data: {
      sme_user_id: smeUserId,
      name: body.name,
      goal: body.goal,
      budget: body.budget != null ? String(body.budget) : null,
      start_date: body.startDate ? new Date(body.startDate) : null,
      end_date: body.endDate ? new Date(body.endDate) : null,
      status: 'draft',
    },
  });
}

async function listCampaigns(smeUserId, { status } = {}) {
  const where = { sme_user_id: smeUserId };
  if (status) where.status = status;
  const rows = await prisma.campaign.findMany({
    where,
    orderBy: { created_at: 'desc' },
    include: {
      creators: { select: { id: true, creator_user_id: true, status: true } },
    },
  });
  return rows;
}

async function getCampaign(smeUserId, id) {
  const c = await prisma.campaign.findFirst({
    where: { id, sme_user_id: smeUserId },
    include: { creators: true },
  });
  if (!c) {
    const err = new Error('Campaign not found');
    err.statusCode = 404;
    throw err;
  }
  return c;
}

async function updateCampaign(smeUserId, id, body) {
  const c = await getCampaign(smeUserId, id);
  if (c.status === 'completed' || c.status === 'cancelled') {
    const err = new Error('Cannot update finished campaign');
    err.statusCode = 400;
    throw err;
  }
  if (body.status) {
    assertTransition(c.status, body.status);
  }
  return prisma.campaign.update({
    where: { id },
    data: {
      name: body.name ?? undefined,
      budget: body.budget != null ? String(body.budget) : undefined,
      end_date: body.endDate ? new Date(body.endDate) : undefined,
      status: body.status ?? undefined,
    },
  });
}

async function deleteCampaign(smeUserId, id) {
  const c = await getCampaign(smeUserId, id);
  if (c.status !== 'draft') {
    const err = new Error('Only draft campaigns can be deleted');
    err.statusCode = 400;
    err.code = 'INVALID_DELETE';
    throw err;
  }
  await prisma.campaign.delete({ where: { id } });
}

async function addCreator(smeUserId, campaignId, { creatorProfileId, status = 'invited' }) {
  await getCampaign(smeUserId, campaignId);
  try {
    return await prisma.campaignCreator.create({
      data: {
        campaign_id: campaignId,
        creator_user_id: creatorProfileId,
        status,
      },
    });
  } catch (e) {
    if (e.code === 'P2002') {
      const err = new Error('Creator already in campaign');
      err.statusCode = 409;
      throw err;
    }
    throw e;
  }
}

async function removeCreator(smeUserId, campaignId, creatorId) {
  await getCampaign(smeUserId, campaignId);
  await prisma.campaignCreator.deleteMany({
    where: { campaign_id: campaignId, creator_user_id: creatorId },
  });
}

async function getMetrics(smeUserId, campaignId) {
  const c = await getCampaign(smeUserId, campaignId);
  const roi =
    c.estimated_revenue != null && c.budget != null && Number(c.budget) > 0
      ? Number(c.estimated_revenue) / Number(c.budget)
      : null;
  return {
    campaignId,
    total_clicks: c.total_clicks.toString(),
    total_conversions: c.total_conversions.toString(),
    estimated_revenue: c.estimated_revenue != null ? Number(c.estimated_revenue) : null,
    budget: c.budget != null ? Number(c.budget) : null,
    roi,
    creators: c.creators,
  };
}

async function postMetrics(smeUserId, campaignId, body) {
  await getCampaign(smeUserId, campaignId);
  return prisma.campaign.update({
    where: { id: campaignId },
    data: {
      total_clicks: body.totalClicks != null ? BigInt(body.totalClicks) : undefined,
      total_conversions: body.totalConversions != null ? BigInt(body.totalConversions) : undefined,
      estimated_revenue:
        body.estimatedRevenue != null ? String(body.estimatedRevenue) : undefined,
    },
  });
}

async function forecast(smeUserId, { budget, creatorIds }) {
  if (!budget || !creatorIds) {
    const err = new Error('budget and creatorIds are required');
    err.statusCode = 400;
    throw err;
  }
  const ids = String(creatorIds).split(',').map((s) => s.trim()).filter(Boolean);
  let scoreSum = 0;
  let n = 0;
  for (const id of ids) {
    // eslint-disable-next-line no-await-in-loop
    const s = await prisma.influenceScore.findFirst({
      where: { user_id: id },
      orderBy: { computed_at: 'desc' },
    });
    if (s) {
      scoreSum += Number(s.total_score);
      n += 1;
    }
  }
  const avg = n ? scoreSum / n : 50;
  const b = Number(budget);
  const predictedReach = Math.round(b * 20 * (avg / 100));
  const predictedEngagement = Math.round(predictedReach * (avg / 200));
  const predictedConversions = Math.round(predictedEngagement * 0.02);
  return { predictedReach, predictedEngagement, predictedConversions, avgInfluenceScore: avg };
}

module.exports = {
  createCampaign,
  listCampaigns,
  getCampaign,
  updateCampaign,
  deleteCampaign,
  addCreator,
  removeCreator,
  getMetrics,
  postMetrics,
  forecast,
};

const { prisma } = require('../../config/db');
const scoreService = require('../ml-scoring/scoreService');
const profileService = require('../profile/profile.service');

async function searchCreators(query) {
  return scoreService.rankCreators(query);
}

async function creatorDetail(creatorId) {
  return profileService.publicProfile(creatorId);
}

async function compare(creatorIds) {
  const ids = [...new Set(creatorIds)].slice(0, 3);
  const out = [];
  for (const id of ids) {
    try {
      // eslint-disable-next-line no-await-in-loop
      const p = await profileService.publicProfile(id);
      out.push(p);
    } catch (_) {
      /* skip missing */
    }
  }
  return { creators: out };
}

async function recommendations(smeUserId) {
  const past = await prisma.campaignCreator.findMany({
    where: { campaign: { sme_user_id: smeUserId } },
    select: { creator_user_id: true },
    take: 50,
  });
  const catSet = new Set();
  for (const pc of past) {
    // eslint-disable-next-line no-await-in-loop
    const u = await prisma.user.findUnique({
      where: { id: pc.creator_user_id },
      select: { category: true },
    });
    if (u?.category) catSet.add(u.category);
  }
  const niche = catSet.size ? [...catSet][0] : undefined;
  const ranked = await scoreService.rankCreators({ niche, page: 1, limit: 10 });
  return ranked.items.map((item) => ({
    creator: item.user,
    score: item.score,
    reason: niche ? `Similar niche to your past campaigns (${niche})` : 'Top creators in marketplace',
  }));
}

module.exports = { searchCreators, creatorDetail, compare, recommendations };

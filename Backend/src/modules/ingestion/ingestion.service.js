const { prisma } = require('../../config/db');
const { getRedis, isRedisReady } = require('../../config/redis');
const { normalizeContentItem, normalizeAccountMetrics } = require('./normalizer');
const ytConnector = require('./connectors/youtube');
const mock = require('./connectors/mock');
const oauthSvc = require('../oauth/oauth.service');
const scoreSvc = require('../ml-scoring/scoreService');

async function invalidateDashboardCache(userId) {
  if (!isRedisReady()) return;
  const redis = getRedis();
  const pattern = `dashboard:${userId}:*`;
  const keys = await redis.keys(pattern);
  if (keys.length) await redis.del(...keys);
  await redis.del(`score:${userId}`);
}

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function pullPlatformData(platform, accessTokenEnc) {
  if (platform === 'youtube') {
    try {
      return await ytConnector.fetchYouTubeData(accessTokenEnc);
    } catch (e) {
      if (e.code === 401 || e.response?.status === 401) {
        const err = new Error('UNAUTHORIZED');
        err.retryAfterRefresh = true;
        throw err;
      }
      if (e.response?.status === 429) {
        const err = new Error('RATE_LIMIT');
        err.retry429 = true;
        throw err;
      }
      throw e;
    }
  }
  return {
    items: mock.mockItems(platform),
    account: mock.mockAccount(platform),
  };
}

async function ingestOneUserPlatform(userId, platform) {
  const cp = await prisma.connectedPlatform.findFirst({
    where: { user_id: userId, platform, is_active: true },
  });
  if (!cp) {
    const err = new Error('Platform not connected');
    err.statusCode = 404;
    throw err;
  }
  const started = new Date();
  let records = 0;
  let errorMessage = null;

  const logRow = await prisma.ingestionLog.create({
    data: {
      user_id: userId,
      platform,
      status: 'success',
      records_fetched: 0,
      started_at: started,
    },
  });

  try {
    let accessEnc = cp.access_token;
    let pull;
    try {
      pull = await pullPlatformData(platform, accessEnc);
    } catch (e) {
      if (e.retryAfterRefresh) {
        await oauthSvc.manualRefresh(userId, platform);
        const refreshed = await prisma.connectedPlatform.findFirst({
          where: { user_id: userId, platform, is_active: true },
        });
        accessEnc = refreshed.access_token;
        pull = await pullPlatformData(platform, accessEnc);
      } else if (e.retry429) {
        for (const ms of [2000, 4000, 8000]) {
          await sleep(ms);
          try {
            pull = await pullPlatformData(platform, accessEnc);
            break;
          } catch (e2) {
            if (!e2.retry429) throw e2;
          }
        }
        if (!pull) throw new Error('Rate limited after retries');
      } else {
        throw e;
      }
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let totalLikes = 0;
    let totalComments = 0;
    let totalShares = 0;
    let totalViews = 0n;

    for (const raw of pull.items) {
      const n = normalizeContentItem(platform, raw);
      await prisma.contentItem.upsert({
        where: {
          platform_external_content_id: {
            platform,
            external_content_id: n.external_content_id,
          },
        },
        create: {
          user_id: userId,
          platform_id: cp.id,
          platform,
          external_content_id: n.external_content_id,
          content_type: n.content_type,
          title: n.title,
          url: n.url,
          thumbnail_url: n.thumbnail_url,
          published_at: n.published_at,
          duration_seconds: n.duration_seconds,
          views: n.views,
          likes: n.likes,
          comments: n.comments,
          shares: n.shares,
          watch_time_seconds: n.watch_time_seconds,
          engagement_rate: n.engagement_rate,
          sentiment_score: n.sentiment_score,
          platform_metadata: n.platform_metadata,
        },
        update: {
          platform_id: cp.id,
          title: n.title,
          url: n.url,
          thumbnail_url: n.thumbnail_url,
          published_at: n.published_at,
          duration_seconds: n.duration_seconds,
          views: n.views,
          likes: n.likes,
          comments: n.comments,
          shares: n.shares,
          watch_time_seconds: n.watch_time_seconds,
          engagement_rate: n.engagement_rate,
          sentiment_score: n.sentiment_score,
          platform_metadata: n.platform_metadata,
          fetched_at: new Date(),
        },
      });
      records += 1;
      totalLikes += n.likes;
      totalComments += n.comments;
      totalShares += n.shares;
      totalViews += n.views;
    }

    const prev = await prisma.platformMetric.findFirst({
      where: { user_id: userId, platform_id: cp.id },
      orderBy: { snapshot_date: 'desc' },
    });

    const accRaw = { ...pull.account, snapshot_date: today };
    if (accRaw.avg_engagement_rate == null && pull.items.length) {
      const v = Number(totalViews) || 1;
      accRaw.avg_engagement_rate = Math.round(((totalLikes + totalComments + totalShares) / v) * 10000) / 100;
    }
    if (accRaw.growth_rate == null && prev) {
      const prevF = Number(prev.followers) || 1;
      const curF = Number(accRaw.followers) || 1;
      accRaw.growth_rate = Math.round(((curF - prevF) / prevF) * 1000) / 1000;
    }
    const acc = normalizeAccountMetrics(platform, accRaw);

    await prisma.platformMetric.create({
      data: {
        user_id: userId,
        platform_id: cp.id,
        platform,
        followers: acc.followers,
        following: acc.following,
        total_views: acc.total_views,
        total_posts: acc.total_posts,
        avg_engagement_rate: acc.avg_engagement_rate,
        growth_rate: acc.growth_rate,
        post_frequency: acc.post_frequency,
        snapshot_date: acc.snapshot_date,
      },
    });

    const aud = mock.mockAudience();
    await prisma.audienceSnapshot.create({
      data: {
        user_id: userId,
        platform_id: cp.id,
        age_distribution: aud.age_distribution,
        location_distribution: aud.location_distribution,
        gender_distribution: aud.gender_distribution,
        interest_tags: aud.interest_tags,
        snapshot_date: today,
      },
    });

    await prisma.connectedPlatform.update({
      where: { id: cp.id },
      data: { last_synced_at: new Date() },
    });

    await prisma.ingestionLog.update({
      where: { id: logRow.id },
      data: {
        status: 'success',
        records_fetched: records,
        completed_at: new Date(),
      },
    });

    await invalidateDashboardCache(userId);
    try {
      await scoreSvc.computeScore(userId);
    } catch (e) {
      // scoring failed but data is saved, so we just log it
      console.error('Post-ingestion scoring failed:', e.message);
    }
    return { platform, records, status: 'success' };
  } catch (e) {
    errorMessage = e.message || 'Unknown error';
    await prisma.ingestionLog.update({
      where: { id: logRow.id },
      data: {
        status: 'failed',
        records_fetched: records,
        error_message: errorMessage,
        completed_at: new Date(),
      },
    });
    const err = new Error(errorMessage);
    err.statusCode = 502;
    err.code = 'INGESTION_FAILED';
    throw err;
  }
}

async function ingestAllForUser(userId) {
  const cps = await prisma.connectedPlatform.findMany({
    where: { user_id: userId, is_active: true },
  });
  const results = [];
  for (const cp of cps) {
    try {
      // eslint-disable-next-line no-await-in-loop
      results.push(await ingestOneUserPlatform(userId, cp.platform));
    } catch (e) {
      results.push({ platform: cp.platform, error: e.message });
    }
  }
  return results;
}

async function ingestStatus(userId) {
  const cps = await prisma.connectedPlatform.findMany({
    where: { user_id: userId },
    select: { platform: true, last_synced_at: true, is_active: true },
  });
  const logs = await prisma.ingestionLog.findMany({
    where: { user_id: userId },
    orderBy: { started_at: 'desc' },
    take: 1,
  });
  const last = logs[0];
  return {
    platforms: cps,
    lastJob: last || null,
  };
}

async function ingestLogs(userId, { limit = 20, platform } = {}) {
  const where = { user_id: userId };
  if (platform) where.platform = platform;
  return prisma.ingestionLog.findMany({
    where,
    orderBy: { started_at: 'desc' },
    take: Math.min(Number(limit) || 20, 100),
  });
}

module.exports = {
  ingestOneUserPlatform,
  ingestAllForUser,
  ingestStatus,
  ingestLogs,
  invalidateDashboardCache,
};

const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { prisma } = require('../../config/db');
const { env } = require('../../config/env');
const { encrypt } = require('../../utils/encryption');
const youtube = require('./platforms/youtube');
const stub = require('./platforms/stub');

const PLATFORMS = ['youtube', 'instagram', 'tiktok', 'spotify', 'twitter', 'facebook'];

function signState(userId, platform) {
  return jwt.sign({ sub: userId, platform }, env.JWT_ACCESS_SECRET, { expiresIn: '10m' });
}

function verifyState(state) {
  return jwt.verify(state, env.JWT_ACCESS_SECRET);
}

function getAuthUrlForPlatform(platform, userId) {
  const state = signState(userId, platform);
  if (platform === 'youtube' && env.YOUTUBE_CLIENT_ID && env.YOUTUBE_CLIENT_SECRET) {
    return youtube.getAuthUrl(state);
  }
  return stub.getAuthUrl(platform, state);
}

async function handleCallback(platform, code, state) {
  const decoded = verifyState(state);
  if (decoded.platform !== platform) {
    const err = new Error('Invalid OAuth state');
    err.statusCode = 400;
    throw err;
  }
  const userId = decoded.sub;
  let tokens;
  if (platform === 'youtube' && env.YOUTUBE_CLIENT_ID && env.YOUTUBE_CLIENT_SECRET) {
    tokens = await youtube.exchangeCode(code);
  } else {
    tokens = await stub.exchangeMockCode(platform, code);
  }
  const tokenExpiresAt = tokens.expiry_date
    ? new Date(tokens.expiry_date)
    : new Date(Date.now() + 3600_000);
  const accessEnc = encrypt(tokens.access_token);
  const refreshEnc = tokens.refresh_token ? encrypt(tokens.refresh_token) : null;
  await prisma.connectedPlatform.upsert({
    where: {
      user_id_platform: { user_id: userId, platform },
    },
    create: {
      user_id: userId,
      platform,
      platform_user_id: tokens.platform_user_id,
      platform_username: tokens.platform_username,
      access_token: accessEnc,
      refresh_token: refreshEnc,
      token_expires_at: tokenExpiresAt,
      scopes: tokens.scopes || [],
      is_active: true,
    },
    update: {
      platform_user_id: tokens.platform_user_id,
      platform_username: tokens.platform_username,
      access_token: accessEnc,
      refresh_token: refreshEnc,
      token_expires_at: tokenExpiresAt,
      scopes: tokens.scopes || [],
      is_active: true,
    },
  });
  return { ok: true, platform };
}

async function listPlatforms(userId) {
  const rows = await prisma.connectedPlatform.findMany({
    where: { user_id: userId },
    select: {
      id: true,
      platform: true,
      platform_username: true,
      token_expires_at: true,
      is_active: true,
      last_synced_at: true,
    },
  });
  return rows;
}

async function disconnect(userId, platform) {
  await prisma.connectedPlatform.deleteMany({
    where: { user_id: userId, platform },
  });
}

async function manualRefresh(userId, platform) {
  const row = await prisma.connectedPlatform.findFirst({
    where: { user_id: userId, platform, is_active: true },
  });
  if (!row) {
    const err = new Error('Platform not connected');
    err.statusCode = 404;
    throw err;
  }
  if (platform === 'youtube' && env.YOUTUBE_CLIENT_ID) {
    const { decrypt } = require('../../utils/encryption');
    const refresh = row.refresh_token ? decrypt(row.refresh_token) : null;
    if (!refresh) {
      const err = new Error('No refresh token stored');
      err.statusCode = 400;
      throw err;
    }
    const { getOAuth2Client } = require('./platforms/youtube');
    const client = getOAuth2Client();
    client.setCredentials({ refresh_token: refresh });
    const { credentials } = await client.refreshAccessToken();
    await prisma.connectedPlatform.update({
      where: { id: row.id },
      data: {
        access_token: encrypt(credentials.access_token),
        token_expires_at: credentials.expiry_date
          ? new Date(credentials.expiry_date)
          : new Date(Date.now() + 3600_000),
      },
    });
    return { refreshed: true, platform };
  }
  const accessEnc = encrypt(`mock-access-${platform}-refreshed-${Date.now()}`);
  await prisma.connectedPlatform.update({
    where: { id: row.id },
    data: {
      access_token: accessEnc,
      token_expires_at: new Date(Date.now() + 3600_000),
    },
  });
  return { refreshed: true, platform, mock: true };
}

async function platformStatus(userId, platform) {
  const row = await prisma.connectedPlatform.findFirst({
    where: { user_id: userId, platform },
  });
  if (!row) {
    return { connected: false, platform };
  }
  const valid =
    row.token_expires_at && row.token_expires_at.getTime() > Date.now() + 60_000;
  return {
    connected: true,
    platform,
    active: row.is_active,
    tokenValid: !!valid,
    expiresAt: row.token_expires_at,
  };
}

async function mockConnect(userId, platform, username) {
  const accessEnc = encrypt(`mock-access-${platform}-${Date.now()}`);
  const refreshEnc = encrypt(`mock-refresh-${platform}-${Date.now()}`);
  const platformUserId = `mock_${platform}_id_${crypto.randomBytes(4).toString('hex')}`;

  await prisma.connectedPlatform.upsert({
    where: {
      user_id_platform: { user_id: userId, platform },
    },
    create: {
      user_id: userId,
      platform,
      platform_user_id: platformUserId,
      platform_username: username,
      access_token: accessEnc,
      refresh_token: refreshEnc,
      token_expires_at: new Date(Date.now() + 86400_000 * 30), // 30 days
      scopes: ['mock_scope'],
      is_active: true,
    },
    update: {
      platform_user_id: platformUserId,
      platform_username: username,
      access_token: accessEnc,
      refresh_token: refreshEnc,
      token_expires_at: new Date(Date.now() + 86400_000 * 30),
      is_active: true,
    },
  });
  return { ok: true, platform };
}

module.exports = {
  PLATFORMS,
  getAuthUrlForPlatform,
  handleCallback,
  listPlatforms,
  disconnect,
  manualRefresh,
  platformStatus,
  mockConnect,
};

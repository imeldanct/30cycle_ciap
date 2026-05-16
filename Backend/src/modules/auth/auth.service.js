const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { prisma } = require('../../config/db');
const { getRedis, isRedisReady } = require('../../config/redis');
const { signAccessToken, signRefreshToken, verifyRefreshToken, ACCESS_TTL_SEC } = require('../../utils/jwt');

const SALT_ROUNDS = 12;
const REFRESH_PREFIX = 'refresh:';
const SESSION_PREFIX = 'session:';
const BLACKLIST_PREFIX = 'blacklist:';
const RESET_PREFIX = 'reset:';

async function redisSetex(key, ttlSec, value) {
  if (!isRedisReady()) return;
  const redis = getRedis();
  await redis.setex(key, ttlSec, value);
}

async function redisGet(key) {
  if (!isRedisReady()) return null;
  return getRedis().get(key);
}

async function redisDel(key) {
  if (!isRedisReady()) return;
  await getRedis().del(key);
}

function accessBlacklistTtlSeconds(decoded) {
  const exp = decoded.exp;
  if (!exp) return ACCESS_TTL_SEC;
  const now = Math.floor(Date.now() / 1000);
  return Math.max(1, exp - now);
}

async function register({ email, password, role }) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    const err = new Error('Email already registered');
    err.statusCode = 409;
    err.code = 'EMAIL_EXISTS';
    throw err;
  }
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      role,
    },
    select: {
      id: true,
      email: true,
      role: true,
      display_name: true,
      created_at: true,
    },
  });
  return user;
}

async function login({ email, password }) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.is_active) {
    const err = new Error('Invalid credentials');
    err.statusCode = 401;
    err.code = 'INVALID_CREDENTIALS';
    throw err;
  }
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    const err = new Error('Invalid credentials');
    err.statusCode = 401;
    err.code = 'INVALID_CREDENTIALS';
    throw err;
  }
  const { token: accessToken, jti: accessJti } = signAccessToken({ sub: user.id, role: user.role });
  const { token: refreshToken, jti: refreshJti } = signRefreshToken({ sub: user.id });
  const ttl = 30 * 24 * 60 * 60;
  await redisSetex(`${REFRESH_PREFIX}${refreshJti}`, ttl, user.id);
  await redisSetex(`${SESSION_PREFIX}${user.id}`, ttl, refreshJti);
  return {
    accessToken,
    refreshToken,
    accessJti,
    refreshJti,
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      display_name: user.display_name,
    },
  };
}

async function refresh({ refreshToken }) {
  let decoded;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch (e) {
    const err = new Error('Invalid refresh token');
    err.statusCode = 401;
    err.code = 'INVALID_REFRESH';
    throw err;
  }
  if (decoded.type !== 'refresh') {
    const err = new Error('Invalid refresh token');
    err.statusCode = 401;
    err.code = 'INVALID_REFRESH';
    throw err;
  }
  const userId = await redisGet(`${REFRESH_PREFIX}${decoded.jti}`);
  if (!userId || userId !== decoded.sub) {
    const err = new Error('Refresh token revoked or unknown');
    err.statusCode = 401;
    err.code = 'INVALID_REFRESH';
    throw err;
  }
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || !user.is_active) {
    const err = new Error('User not found');
    err.statusCode = 401;
    err.code = 'INVALID_REFRESH';
    throw err;
  }
  await redisDel(`${REFRESH_PREFIX}${decoded.jti}`);
  const { token: accessToken } = signAccessToken({ sub: user.id, role: user.role });
  const { token: newRefresh, jti: newRefreshJti } = signRefreshToken({ sub: user.id });
  const ttl = 30 * 24 * 60 * 60;
  await redisSetex(`${REFRESH_PREFIX}${newRefreshJti}`, ttl, user.id);
  await redisSetex(`${SESSION_PREFIX}${user.id}`, ttl, newRefreshJti);
  return { accessToken, refreshToken: newRefresh };
}

async function logout({ accessToken }) {
  const jwt = require('jsonwebtoken');
  const { env } = require('../../config/env');
  let decoded;
  try {
    decoded = jwt.verify(accessToken, env.JWT_ACCESS_SECRET);
  } catch (_) {
    return;
  }
  if (decoded.jti) {
    await redisSetex(`${BLACKLIST_PREFIX}${decoded.jti}`, accessBlacklistTtlSeconds(decoded), '1');
  }
  if (decoded.sub) {
    const sjti = await redisGet(`${SESSION_PREFIX}${decoded.sub}`);
    if (sjti) await redisDel(`${REFRESH_PREFIX}${sjti}`);
    await redisDel(`${SESSION_PREFIX}${decoded.sub}`);
  }
}

async function getMe(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      connected_platforms: {
        where: { is_active: true },
        select: {
          id: true,
          platform: true,
          platform_username: true,
          token_expires_at: true,
          last_synced_at: true,
        },
      },
    },
  });
  if (!user) {
    const err = new Error('User not found');
    err.statusCode = 404;
    err.code = 'NOT_FOUND';
    throw err;
  }
  const { passwordHash, ...rest } = user;
  return rest;
}

async function updateProfile(userId, data) {
  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      display_name: data.displayName ?? undefined,
      bio: data.bio ?? undefined,
      category: data.category ?? undefined,
      location: data.location ?? undefined,
    },
    select: {
      id: true,
      email: true,
      role: true,
      display_name: true,
      bio: true,
      category: true,
      location: true,
      updated_at: true,
    },
  });
  return user;
}

async function changePassword(userId, { currentPassword, newPassword }) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }
  const ok = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!ok) {
    const err = new Error('Current password is incorrect');
    err.statusCode = 400;
    err.code = 'INVALID_PASSWORD';
    throw err;
  }
  const passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
  await prisma.user.update({ where: { id: userId }, data: { passwordHash } });
}

async function forgotPassword(email) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return { sent: true };
  const token = crypto.randomBytes(32).toString('hex');
  await redisSetex(`${RESET_PREFIX}${token}`, 60 * 60, user.id);
  return { sent: true, token: process.env.NODE_ENV === 'development' ? token : undefined };
}

async function resetPassword({ token, newPassword }) {
  const userId = await redisGet(`${RESET_PREFIX}${token}`);
  if (!userId) {
    const err = new Error('Invalid or expired reset token');
    err.statusCode = 400;
    err.code = 'INVALID_TOKEN';
    throw err;
  }
  const passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
  await prisma.user.update({ where: { id: userId }, data: { passwordHash } });
  await redisDel(`${RESET_PREFIX}${token}`);
}

async function deleteAccount(userId, password) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    const err = new Error('Password confirmation failed');
    err.statusCode = 400;
    err.code = 'INVALID_PASSWORD';
    throw err;
  }
  await prisma.user.delete({ where: { id: userId } });
}

module.exports = {
  register,
  login,
  refresh,
  logout,
  getMe,
  updateProfile,
  changePassword,
  forgotPassword,
  resetPassword,
  deleteAccount,
};

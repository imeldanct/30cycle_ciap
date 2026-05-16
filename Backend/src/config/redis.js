const Redis = require('ioredis');
const { env } = require('./env');
const logger = require('../utils/logger');

let redis = null;
let redisReady = false;

function connectRedis() {
  try {
    redis = new Redis(env.REDIS_URL, {
      maxRetriesPerRequest: 2,
      lazyConnect: true,
      enableOfflineQueue: false,
    });
    redis.on('ready', () => {
      redisReady = true;
      logger.info('Redis ready');
    });
    redis.on('error', (err) => {
      redisReady = false;
      logger.warn('Redis error (API continues without cache)', err.message);
    });
    redis.on('close', () => {
      redisReady = false;
    });
    redis.connect().catch((err) => {
      logger.warn('Redis connect failed — continuing without Redis', err.message);
      redisReady = false;
    });
  } catch (e) {
    logger.warn('Redis init failed — continuing without Redis', e.message);
    redis = null;
    redisReady = false;
  }
}

function getRedis() {
  return redis;
}

function isRedisReady() {
  return redisReady && redis && redis.status === 'ready';
}

async function disconnectRedis() {
  if (redis) {
    try {
      await redis.quit();
    } catch (_) {
      /* ignore */
    }
    redis = null;
    redisReady = false;
  }
}

module.exports = { connectRedis, getRedis, disconnectRedis, isRedisReady };

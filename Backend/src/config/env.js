const path = require('path');

function required(name, fallback = undefined) {
  const v = process.env[name];
  if (v === undefined || v === '') {
    if (fallback !== undefined) return fallback;
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return v;
}

const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: parseInt(process.env.PORT || '5000', 10),
  DATABASE_URL: process.env.DATABASE_URL,
  REDIS_URL: process.env.REDIS_URL || 'redis://localhost:6379',
  JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET,
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET,
  TOKEN_ENCRYPTION_KEY: process.env.TOKEN_ENCRYPTION_KEY,
  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:3000',
  RATE_LIMIT_WINDOW_MS: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10),
  RATE_LIMIT_MAX: parseInt(process.env.RATE_LIMIT_MAX || '100', 10),
  FRONTEND_URL: process.env.FRONTEND_URL || process.env.CORS_ORIGIN || 'http://localhost:3000',
  YOUTUBE_CLIENT_ID: process.env.YOUTUBE_CLIENT_ID || '',
  YOUTUBE_CLIENT_SECRET: process.env.YOUTUBE_CLIENT_SECRET || '',
  YOUTUBE_REDIRECT_URI:
    process.env.YOUTUBE_REDIRECT_URI ||
    'http://localhost:5000/api/v1/oauth/youtube/callback',
  API_BASE_PATH: '/api/v1',
};

function oauthRedirect(platform) {
  const key = `${platform.toUpperCase()}_REDIRECT_URI`;
  if (process.env[key]) return process.env[key];
  return `http://localhost:${env.PORT}/api/v1/oauth/${platform}/callback`;
}

function assertEnv() {
  required('DATABASE_URL');
  required('JWT_ACCESS_SECRET');
  required('JWT_REFRESH_SECRET');
  required('TOKEN_ENCRYPTION_KEY');
  if (env.TOKEN_ENCRYPTION_KEY.length !== 64) {
    throw new Error('TOKEN_ENCRYPTION_KEY must be 64 hex characters (32 bytes)');
  }
}

module.exports = { env, assertEnv, oauthRedirect, path };

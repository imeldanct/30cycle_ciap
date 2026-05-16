const crypto = require('crypto');
const { env } = require('../../../config/env');

function redirectUri(platform) {
  const key = `${platform.toUpperCase()}_REDIRECT_URI`;
  if (process.env[key]) return process.env[key];
  return `http://localhost:${env.PORT}/api/v1/oauth/${platform}/callback`;
}

function getAuthUrl(platform, state) {
  const q = new URLSearchParams({
    mock: '1',
    platform,
    state,
  });
  return `${redirectUri(platform)}?${q.toString()}&code=mock_${platform}_${crypto.randomBytes(8).toString('hex')}`;
}

async function exchangeMockCode(platform, code) {
  if (!String(code).startsWith(`mock_${platform}_`)) {
    const err = new Error('Invalid mock authorization code');
    err.statusCode = 400;
    throw err;
  }
  return {
    access_token: `mock-access-${platform}-${crypto.randomBytes(16).toString('hex')}`,
    refresh_token: `mock-refresh-${platform}-${crypto.randomBytes(16).toString('hex')}`,
    expiry_date: Date.now() + 3600_000,
    platform_user_id: `${platform}_user_${crypto.randomBytes(4).toString('hex')}`,
    platform_username: `${platform}_creator`,
    scopes: ['mock'],
  };
}

module.exports = { getAuthUrl, exchangeMockCode, redirectUri };

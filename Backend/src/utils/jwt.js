const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { env } = require('../config/env');

const ACCESS_TTL_SEC = 15 * 60;
const REFRESH_TTL_SEC = 30 * 24 * 60 * 60;

function signAccessToken(payload) {
  const jti = crypto.randomUUID();
  return {
    token: jwt.sign(
      { ...payload, type: 'access', jti },
      env.JWT_ACCESS_SECRET,
      { expiresIn: ACCESS_TTL_SEC },
    ),
    jti,
  };
}

function signRefreshToken(payload) {
  const jti = crypto.randomUUID();
  return {
    token: jwt.sign(
      { sub: payload.sub, type: 'refresh', jti },
      env.JWT_REFRESH_SECRET,
      { expiresIn: REFRESH_TTL_SEC },
    ),
    jti,
  };
}

function verifyAccessToken(token) {
  return jwt.verify(token, env.JWT_ACCESS_SECRET);
}

function verifyRefreshToken(token) {
  return jwt.verify(token, env.JWT_REFRESH_SECRET);
}

module.exports = {
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  ACCESS_TTL_SEC,
  REFRESH_TTL_SEC,
};

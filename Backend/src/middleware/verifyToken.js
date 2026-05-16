const { verifyAccessToken } = require('../utils/jwt');
const { getRedis, isRedisReady } = require('../config/redis');
const { AuthenticationError } = require('../utils/errors');

async function verifyToken(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return next(new AuthenticationError('Missing or invalid Authorization header'));
  }
  const token = header.slice(7);
  try {
    const decoded = verifyAccessToken(token);
    if (decoded.type !== 'access') {
      return next(new AuthenticationError('Invalid token type'));
    }
    if (isRedisReady()) {
      const redis = getRedis();
      const bl = await redis.get(`blacklist:${decoded.jti}`);
      if (bl) {
        return next(new AuthenticationError('Token has been revoked'));
      }
    }
    req.user = { id: decoded.sub, role: decoded.role, jti: decoded.jti };
    return next();
  } catch (e) {
    return next(new AuthenticationError('Invalid or expired token'));
  }
}

module.exports = { verifyToken };

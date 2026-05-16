const { success, fail } = require('../../utils/apiResponse');
const svc = require('./oauth.service');
const { env } = require('../../config/env');

function isValidPlatform(p) {
  return svc.PLATFORMS.includes(p);
}

async function start(req, res, next) {
  try {
    const { platform } = req.params;
    if (!isValidPlatform(platform)) {
      return fail(res, 400, 'INVALID_PLATFORM', 'Unsupported platform');
    }
    const url = svc.getAuthUrlForPlatform(platform, req.user.id);
    console.log(`Generating Auth URL for platform ${platform}: ${url}`);

    // If client expects JSON, return the URL instead of redirecting
    // This allows SPA frontends to handle the redirection manually with Auth headers
    if (req.headers.accept?.includes('application/json')) {
      return success(res, { url });
    }

    return res.redirect(302, url);
  } catch (e) {
    return next(e);
  }
}

async function callback(req, res, next) {
  const { platform } = req.params;
  const { code, state } = req.query;
  const frontendUrl = env.FRONTEND_URL;

  try {
    if (!isValidPlatform(platform)) {
      return res.redirect(`${frontendUrl}/creator/social/callback?status=error&platform=${platform}&message=Invalid platform`);
    }
    if (!code || !state) {
      return res.redirect(`${frontendUrl}/creator/social/callback?status=error&platform=${platform}&message=Missing OAuth code or state`);
    }

    await svc.handleCallback(platform, code, state);
    console.log(`Successfully connected platform: ${platform}`);
    
    return res.redirect(`${frontendUrl}/creator/social/callback?status=success&platform=${platform}`);
  } catch (e) {
    console.error(`OAuth callback error for ${platform}:`, e);
    const msg = encodeURIComponent(e.message || 'Authentication failed');
    return res.redirect(`${frontendUrl}/creator/social/callback?status=error&platform=${platform}&message=${msg}`);
  }
}

async function platforms(req, res, next) {
  try {
    const rows = await svc.listPlatforms(req.user.id);
    return success(res, rows);
  } catch (e) {
    return next(e);
  }
}

async function disconnect(req, res, next) {
  try {
    const { platform } = req.params;
    if (!isValidPlatform(platform)) {
      return fail(res, 400, 'INVALID_PLATFORM', 'Unsupported platform');
    }
    await svc.disconnect(req.user.id, platform);
    return success(res, null, 'Disconnected');
  } catch (e) {
    return next(e);
  }
}

async function refreshPlatform(req, res, next) {
  try {
    const { platform } = req.params;
    if (!isValidPlatform(platform)) {
      return fail(res, 400, 'INVALID_PLATFORM', 'Unsupported platform');
    }
    const out = await svc.manualRefresh(req.user.id, platform);
    return success(res, out);
  } catch (e) {
    return next(e);
  }
}

async function status(req, res, next) {
  try {
    const { platform } = req.params;
    if (!isValidPlatform(platform)) {
      return fail(res, 400, 'INVALID_PLATFORM', 'Unsupported platform');
    }
    const out = await svc.platformStatus(req.user.id, platform);
    return success(res, out);
  } catch (e) {
    return next(e);
  }
}

async function mockConnect(req, res, next) {
  try {
    const { platform } = req.params;
    const { username } = req.body;
    if (!isValidPlatform(platform)) {
      return fail(res, 400, 'INVALID_PLATFORM', 'Unsupported platform');
    }
    await svc.mockConnect(req.user.id, platform, username || `mock_${platform}_user`);
    return success(res, { platform }, 'Platform mock-connected');
  } catch (e) {
    return next(e);
  }
}

module.exports = { start, callback, platforms, disconnect, refreshPlatform, status, mockConnect };

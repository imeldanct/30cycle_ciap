const { success, fail } = require('../../utils/apiResponse');
const svc = require('./ingestion.service');

async function ingestPlatform(req, res, next) {
  try {
    const { platform } = req.params;
    const out = await svc.ingestOneUserPlatform(req.user.id, platform);
    return success(res, out);
  } catch (e) {
    return next(e);
  }
}

async function ingestAll(req, res, next) {
  try {
    const out = await svc.ingestAllForUser(req.user.id);
    return success(res, out);
  } catch (e) {
    return next(e);
  }
}

async function status(req, res, next) {
  try {
    const out = await svc.ingestStatus(req.user.id);
    return success(res, out);
  } catch (e) {
    return next(e);
  }
}

async function logs(req, res, next) {
  try {
    const { limit, platform } = req.query;
    const rows = await svc.ingestLogs(req.user.id, { limit, platform });
    return success(res, rows);
  } catch (e) {
    return next(e);
  }
}

module.exports = { ingestPlatform, ingestAll, status, logs };

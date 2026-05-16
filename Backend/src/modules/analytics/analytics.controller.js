const { success } = require('../../utils/apiResponse');
const svc = require('./analytics.service');

async function audience(req, res, next) {
  try {
    const data = await svc.audienceAll(req.user.id);
    return success(res, data);
  } catch (e) {
    return next(e);
  }
}

async function audienceOne(req, res, next) {
  try {
    const data = await svc.audiencePlatform(req.user.id, req.params.platformId);
    return success(res, data);
  } catch (e) {
    return next(e);
  }
}

async function trends(req, res, next) {
  try {
    const data = await svc.trends(req.user.id, req.query);
    return success(res, data);
  } catch (e) {
    return next(e);
  }
}

async function retention(req, res, next) {
  try {
    const data = await svc.retentionStub();
    return success(res, data);
  } catch (e) {
    return next(e);
  }
}

async function compare(req, res, next) {
  try {
    const data = await svc.comparePeriods(req.user.id, req.query);
    return success(res, data);
  } catch (e) {
    return next(e);
  }
}

module.exports = { audience, audienceOne, trends, retention, compare };

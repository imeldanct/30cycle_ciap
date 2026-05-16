const { success } = require('../../utils/apiResponse');
const svc = require('./content.service');

async function list(req, res, next) {
  try {
    const data = await svc.listContent(req.user.id, req.query);
    return success(res, data);
  } catch (e) {
    return next(e);
  }
}

async function one(req, res, next) {
  try {
    const data = await svc.getContent(req.user.id, req.params.id);
    return success(res, data);
  } catch (e) {
    return next(e);
  }
}

async function sentiment(req, res, next) {
  try {
    await svc.getContent(req.user.id, req.params.id);
    const data = await svc.sentimentStub();
    return success(res, data);
  } catch (e) {
    return next(e);
  }
}

async function bestTimes(req, res, next) {
  try {
    const data = await svc.bestTimes(req.user.id);
    return success(res, data);
  } catch (e) {
    return next(e);
  }
}

async function byType(req, res, next) {
  try {
    const data = await svc.byType(req.user.id);
    return success(res, data);
  } catch (e) {
    return next(e);
  }
}

module.exports = { list, one, sentiment, bestTimes, byType };

const { success } = require('../../utils/apiResponse');
const svc = require('./metrics.service');

async function hist(req, res, next) {
  try {
    const data = await svc.history(req.user.id, req.params.platformId, req.query);
    return success(res, data);
  } catch (e) {
    return next(e);
  }
}

async function latest(req, res, next) {
  try {
    const data = await svc.latest(req.user.id, req.params.platformId);
    return success(res, data);
  } catch (e) {
    return next(e);
  }
}

module.exports = { hist, latest };

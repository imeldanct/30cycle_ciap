const { success } = require('../../utils/apiResponse');
const scoreService = require('./scoreService');

async function me(req, res, next) {
  try {
    const row = await scoreService.getCachedScoreMe(req.user.id);
    return success(res, row);
  } catch (e) {
    return next(e);
  }
}

async function history(req, res, next) {
  try {
    const rows = await scoreService.scoreHistory(req.user.id, req.query);
    return success(res, rows);
  } catch (e) {
    return next(e);
  }
}

async function compute(req, res, next) {
  try {
    const row = await scoreService.computeScore(req.user.id);
    return success(res, row);
  } catch (e) {
    return next(e);
  }
}

async function computeAdmin(req, res, next) {
  try {
    const row = await scoreService.computeScore(req.params.creatorId);
    return success(res, row);
  } catch (e) {
    return next(e);
  }
}

async function rank(req, res, next) {
  try {
    const data = await scoreService.rankCreators(req.query);
    return success(res, data);
  } catch (e) {
    return next(e);
  }
}

async function breakdown(req, res, next) {
  try {
    const data = await scoreService.breakdown(req.params.creatorId);
    return success(res, data);
  } catch (e) {
    return next(e);
  }
}

module.exports = { me, history, compute, computeAdmin, rank, breakdown };

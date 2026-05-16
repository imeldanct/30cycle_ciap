const { success } = require('../../utils/apiResponse');
const svc = require('./dashboard.service');

async function dashboard(req, res, next) {
  try {
    const period = req.query.period || '30d';
    const data = await svc.dashboardSummary(req.user.id, period);
    return success(res, data);
  } catch (e) {
    return next(e);
  }
}

async function platforms(req, res, next) {
  try {
    const data = await svc.platformsBreakdown(req.user.id);
    return success(res, data);
  } catch (e) {
    return next(e);
  }
}

async function summaryPlatform(req, res, next) {
  try {
    const data = await svc.platformSummary(req.user.id, req.params.platformId);
    return success(res, data);
  } catch (e) {
    return next(e);
  }
}

async function topContent(req, res, next) {
  try {
    const data = await svc.topContent(req.user.id, req.query);
    return success(res, data);
  } catch (e) {
    return next(e);
  }
}

async function growth(req, res, next) {
  try {
    const data = await svc.growthSeries(req.user.id, req.query);
    return success(res, data);
  } catch (e) {
    return next(e);
  }
}

async function engagement(req, res, next) {
  try {
    const data = await svc.engagementTrend(req.user.id, req.query);
    return success(res, data);
  } catch (e) {
    return next(e);
  }
}

module.exports = { dashboard, platforms, summaryPlatform, topContent, growth, engagement };

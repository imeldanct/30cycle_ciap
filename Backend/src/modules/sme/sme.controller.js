const { validationResult } = require('express-validator');
const { success, fail } = require('../../utils/apiResponse');
const discovery = require('./discovery.service');
const campaigns = require('./campaign.service');

function check(req, res) {
  const e = validationResult(req);
  if (!e.isEmpty()) {
    fail(res, 400, 'VALIDATION_ERROR', e.array()[0].msg);
    return true;
  }
  return false;
}

async function listCreators(req, res, next) {
  try {
    const data = await discovery.searchCreators(req.query);
    return success(res, data);
  } catch (e) {
    return next(e);
  }
}

async function oneCreator(req, res, next) {
  try {
    const data = await discovery.creatorDetail(req.params.creatorId);
    return success(res, data);
  } catch (e) {
    return next(e);
  }
}

async function compare(req, res, next) {
  try {
    if (check(req, res)) return;
    const ids = req.body.creatorIds;
    const data = await discovery.compare(ids);
    return success(res, data);
  } catch (e) {
    return next(e);
  }
}

async function recommendations(req, res, next) {
  try {
    const data = await discovery.recommendations(req.user.id);
    return success(res, data);
  } catch (e) {
    return next(e);
  }
}

async function createCampaign(req, res, next) {
  try {
    if (check(req, res)) return;
    const row = await campaigns.createCampaign(req.user.id, req.body);
    return success(res, row, 'Created', 201);
  } catch (e) {
    return next(e);
  }
}

async function listCampaigns(req, res, next) {
  try {
    const data = await campaigns.listCampaigns(req.user.id, req.query);
    return success(res, data);
  } catch (e) {
    return next(e);
  }
}

async function getCampaign(req, res, next) {
  try {
    const data = await campaigns.getCampaign(req.user.id, req.params.id);
    return success(res, data);
  } catch (e) {
    return next(e);
  }
}

async function updateCampaign(req, res, next) {
  try {
    if (check(req, res)) return;
    const data = await campaigns.updateCampaign(req.user.id, req.params.id, req.body);
    return success(res, data);
  } catch (e) {
    return next(e);
  }
}

async function deleteCampaign(req, res, next) {
  try {
    await campaigns.deleteCampaign(req.user.id, req.params.id);
    return success(res, null, 'Deleted');
  } catch (e) {
    return next(e);
  }
}

async function addCreator(req, res, next) {
  try {
    if (check(req, res)) return;
    const row = await campaigns.addCreator(req.user.id, req.params.id, req.body);
    return success(res, row, 'Added', 201);
  } catch (e) {
    return next(e);
  }
}

async function removeCreator(req, res, next) {
  try {
    await campaigns.removeCreator(req.user.id, req.params.id, req.params.creatorId);
    return success(res, null, 'Removed');
  } catch (e) {
    return next(e);
  }
}

async function getMetrics(req, res, next) {
  try {
    const data = await campaigns.getMetrics(req.user.id, req.params.id);
    return success(res, data);
  } catch (e) {
    return next(e);
  }
}

async function postMetrics(req, res, next) {
  try {
    if (check(req, res)) return;
    const data = await campaigns.postMetrics(req.user.id, req.params.id, req.body);
    return success(res, data);
  } catch (e) {
    return next(e);
  }
}

async function forecast(req, res, next) {
  try {
    const data = await campaigns.forecast(req.user.id, req.query);
    return success(res, data);
  } catch (e) {
    return next(e);
  }
}

module.exports = {
  listCreators,
  oneCreator,
  compare,
  recommendations,
  createCampaign,
  listCampaigns,
  getCampaign,
  updateCampaign,
  deleteCampaign,
  addCreator,
  removeCreator,
  getMetrics,
  postMetrics,
  forecast,
};

const { body, validationResult } = require('express-validator');
const { success, fail } = require('../../utils/apiResponse');
const svc = require('./admin.service');

function check(req, res) {
  const e = validationResult(req);
  if (!e.isEmpty()) {
    fail(res, 400, 'VALIDATION_ERROR', e.array()[0].msg);
    return true;
  }
  return false;
}

async function users(req, res, next) {
  try {
    const data = await svc.listUsers(req.query);
    return success(res, data);
  } catch (e) {
    return next(e);
  }
}

async function userStatus(req, res, next) {
  try {
    if (check(req, res)) return;
    const data = await svc.setUserStatus(req.params.id, req.body.isActive);
    return success(res, data);
  } catch (e) {
    return next(e);
  }
}

async function ingestTrigger(req, res, next) {
  try {
    const data = await svc.globalIngest();
    return success(res, data);
  } catch (e) {
    return next(e);
  }
}

async function stats(req, res, next) {
  try {
    const data = await svc.platformStats();
    return success(res, data);
  } catch (e) {
    return next(e);
  }
}

const statusRules = [body('isActive').isBoolean()];

module.exports = { users, userStatus, ingestTrigger, stats, statusRules };

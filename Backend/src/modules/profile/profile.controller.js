const { success, fail } = require('../../utils/apiResponse');
const { body, validationResult } = require('express-validator');
const svc = require('./profile.service');

function validate(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    fail(res, 400, 'VALIDATION_ERROR', errors.array()[0].msg);
    return true;
  }
  return false;
}

async function pub(req, res, next) {
  try {
    const data = await svc.publicProfile(req.params.creatorId);
    return success(res, data);
  } catch (e) {
    return next(e);
  }
}

async function pubContent(req, res, next) {
  try {
    const data = await svc.publicContent(req.params.creatorId, req.query);
    return success(res, data);
  } catch (e) {
    return next(e);
  }
}

async function visibility(req, res, next) {
  try {
    if (validate(req, res)) return;
    const data = await svc.setVisibility(req.user.id, req.body.isPublic);
    return success(res, data);
  } catch (e) {
    return next(e);
  }
}

async function share(req, res, next) {
  try {
    const data = await svc.shareLink(req.user.id);
    return success(res, data);
  } catch (e) {
    return next(e);
  }
}

const visibilityRules = [body('isPublic').isBoolean()];

module.exports = { pub, pubContent, visibility, share, visibilityRules };

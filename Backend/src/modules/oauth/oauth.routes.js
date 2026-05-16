const express = require('express');
const { verifyToken } = require('../../middleware/verifyToken');
const { requireRole } = require('../../middleware/requireRole');
const { oauthLimiter } = require('../../middleware/rateLimiter');
const ctrl = require('./oauth.controller');

const router = express.Router();

router.use(oauthLimiter);

router.get('/platforms', verifyToken, ctrl.platforms);
router.get('/:platform/callback', ctrl.callback);
router.get('/:platform', verifyToken, requireRole('creator'), ctrl.start);
router.delete('/:platform', verifyToken, requireRole('creator'), ctrl.disconnect);
router.post('/:platform/refresh', verifyToken, requireRole('creator'), ctrl.refreshPlatform);
router.post('/:platform/mock', verifyToken, requireRole('creator'), ctrl.mockConnect);
router.get('/:platform/status', verifyToken, requireRole('creator'), ctrl.status);

module.exports = router;

const express = require('express');
const { verifyToken } = require('../../middleware/verifyToken');
const { requireRole } = require('../../middleware/requireRole');
const { dashboardLimiter } = require('../../middleware/rateLimiter');
const ctrl = require('./dashboard.controller');

const router = express.Router();

router.use(dashboardLimiter);

router.get('/', verifyToken, requireRole('creator'), ctrl.dashboard);
router.get('/platforms', verifyToken, requireRole('creator'), ctrl.platforms);
router.get('/summary/:platformId', verifyToken, requireRole('creator'), ctrl.summaryPlatform);
router.get('/top-content', verifyToken, requireRole('creator'), ctrl.topContent);
router.get('/growth', verifyToken, requireRole('creator'), ctrl.growth);
router.get('/engagement', verifyToken, requireRole('creator'), ctrl.engagement);

module.exports = router;

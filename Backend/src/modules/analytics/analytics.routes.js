const express = require('express');
const { verifyToken } = require('../../middleware/verifyToken');
const { requireRole } = require('../../middleware/requireRole');
const ctrl = require('./analytics.controller');

const router = express.Router();

router.get('/audience', verifyToken, requireRole('creator'), ctrl.audience);
router.get('/audience/:platformId', verifyToken, requireRole('creator'), ctrl.audienceOne);
router.get('/trends', verifyToken, requireRole('creator'), ctrl.trends);
router.get('/retention', verifyToken, requireRole('creator'), ctrl.retention);
router.get('/compare-periods', verifyToken, requireRole('creator'), ctrl.compare);

module.exports = router;

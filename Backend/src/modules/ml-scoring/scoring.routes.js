const express = require('express');
const { verifyToken } = require('../../middleware/verifyToken');
const { requireRole } = require('../../middleware/requireRole');
const { scoreComputeLimiter } = require('../../middleware/rateLimiter');
const ctrl = require('./scoring.controller');

const router = express.Router();

router.get('/me', verifyToken, requireRole('creator'), ctrl.me);
router.get('/history', verifyToken, requireRole('creator'), ctrl.history);
router.post('/compute', verifyToken, requireRole('creator'), scoreComputeLimiter, ctrl.compute);
router.post(
  '/compute/:creatorId',
  verifyToken,
  requireRole('admin'),
  ctrl.computeAdmin,
);
router.get('/rank', verifyToken, requireRole('sme', 'admin'), ctrl.rank);
router.get('/breakdown/:creatorId', verifyToken, requireRole('sme', 'admin'), ctrl.breakdown);

module.exports = router;

const express = require('express');
const { verifyToken } = require('../../middleware/verifyToken');
const { requireRole } = require('../../middleware/requireRole');
const { adminIngestLimiter } = require('../../middleware/rateLimiter');
const ctrl = require('./admin.controller');

const router = express.Router();

router.use(verifyToken, requireRole('admin'));

router.get('/users', ctrl.users);
router.put('/users/:id/status', ctrl.statusRules, ctrl.userStatus);
router.post('/ingest/trigger', adminIngestLimiter, ctrl.ingestTrigger);
router.get('/stats', ctrl.stats);

module.exports = router;

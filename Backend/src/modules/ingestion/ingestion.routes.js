const express = require('express');
const { verifyToken } = require('../../middleware/verifyToken');
const { requireRole } = require('../../middleware/requireRole');
const { ingestAllLimiter, defaultLimiter } = require('../../middleware/rateLimiter');
const ctrl = require('./ingestion.controller');

const router = express.Router();

router.post('/all', verifyToken, requireRole('creator'), ingestAllLimiter, ctrl.ingestAll);
router.post('/:platform', verifyToken, requireRole('creator'), defaultLimiter, ctrl.ingestPlatform);
router.get('/status', verifyToken, requireRole('creator'), ctrl.status);
router.get('/logs', verifyToken, requireRole('creator'), ctrl.logs);

module.exports = router;

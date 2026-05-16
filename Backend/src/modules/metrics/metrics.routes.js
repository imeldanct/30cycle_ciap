const express = require('express');
const { verifyToken } = require('../../middleware/verifyToken');
const { requireRole } = require('../../middleware/requireRole');
const ctrl = require('./metrics.controller');

const router = express.Router();

router.get('/:platformId/latest', verifyToken, requireRole('creator'), ctrl.latest);
router.get('/:platformId', verifyToken, requireRole('creator'), ctrl.hist);

module.exports = router;

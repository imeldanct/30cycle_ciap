const express = require('express');
const { verifyToken } = require('../../middleware/verifyToken');
const { requireRole } = require('../../middleware/requireRole');
const ctrl = require('./content.controller');

const router = express.Router();

router.get('/by-type', verifyToken, requireRole('creator'), ctrl.byType);
router.get('/best-times', verifyToken, requireRole('creator'), ctrl.bestTimes);
router.get('/:id/sentiment', verifyToken, requireRole('creator'), ctrl.sentiment);
router.get('/:id', verifyToken, requireRole('creator'), ctrl.one);
router.get('/', verifyToken, requireRole('creator'), ctrl.list);

module.exports = router;

const express = require('express');
const { verifyToken } = require('../../middleware/verifyToken');
const { requireRole } = require('../../middleware/requireRole');
const ctrl = require('./profile.controller');

const router = express.Router();

router.patch('/visibility', verifyToken, requireRole('creator'), ctrl.visibilityRules, ctrl.visibility);
router.get('/me/share-link', verifyToken, requireRole('creator'), ctrl.share);
router.get('/:creatorId/content', ctrl.pubContent);
router.get('/:creatorId', ctrl.pub);

module.exports = router;

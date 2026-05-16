const express = require('express');
const { verifyToken } = require('../../middleware/verifyToken');
const { requireRole } = require('../../middleware/requireRole');
const ctrl = require('./sme.controller');
const v = require('./sme.validator');

const router = express.Router();

router.use(verifyToken, requireRole('sme'));

router.get('/forecast', ctrl.forecast);
router.get('/recommendations', ctrl.recommendations);
router.get('/creators', ctrl.listCreators);
router.post('/compare', v.compareRules, ctrl.compare);
router.get('/creators/:creatorId', ctrl.oneCreator);

router.post('/campaigns', v.campaignCreateRules, ctrl.createCampaign);
router.get('/campaigns', ctrl.listCampaigns);
router.get('/campaigns/:id/metrics', ctrl.getMetrics);
router.post('/campaigns/:id/metrics', v.metricsPostRules, ctrl.postMetrics);
router.post('/campaigns/:id/creators', v.addCreatorRules, ctrl.addCreator);
router.delete('/campaigns/:id/creators/:creatorId', ctrl.removeCreator);
router.get('/campaigns/:id', ctrl.getCampaign);
router.put('/campaigns/:id', v.campaignUpdateRules, ctrl.updateCampaign);
router.delete('/campaigns/:id', ctrl.deleteCampaign);

module.exports = router;

const { body } = require('express-validator');

const compareRules = [
  body('creatorIds').isArray({ min: 2, max: 3 }),
  body('creatorIds.*').isUUID(),
];

const campaignCreateRules = [
  body('name').isString().isLength({ min: 1, max: 255 }),
  body('goal').isIn(['brand_awareness', 'engagement', 'sales']),
  body('budget').optional().isNumeric(),
  body('startDate').optional().isISO8601(),
  body('endDate').optional().isISO8601(),
];

const campaignUpdateRules = [
  body('name').optional().isString(),
  body('budget').optional().isNumeric(),
  body('endDate').optional().isISO8601(),
  body('status').optional().isIn(['draft', 'active', 'completed', 'cancelled']),
];

const addCreatorRules = [
  body('creatorProfileId').isUUID(),
  body('status').optional().isIn(['invited', 'accepted', 'active', 'completed', 'declined']),
];

const metricsPostRules = [
  body('totalClicks').optional().isInt(),
  body('totalConversions').optional().isInt(),
  body('estimatedRevenue').optional().isNumeric(),
];

module.exports = {
  compareRules,
  campaignCreateRules,
  campaignUpdateRules,
  addCreatorRules,
  metricsPostRules,
};

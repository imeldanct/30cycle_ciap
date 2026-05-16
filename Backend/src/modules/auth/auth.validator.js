const { body } = require('express-validator');

const registerRules = [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 8 }),
  body('role').isIn(['creator', 'sme']),
];

const loginRules = [body('email').isEmail().normalizeEmail(), body('password').notEmpty()];

const refreshRules = [body('refreshToken').notEmpty()];

const profileRules = [
  body('displayName').optional().isString().isLength({ max: 100 }),
  body('bio').optional().isString(),
  body('category').optional().isString().isLength({ max: 50 }),
  body('location').optional().isString().isLength({ max: 100 }),
];

const passwordRules = [
  body('currentPassword').notEmpty(),
  body('newPassword').isLength({ min: 8 }),
];

const forgotRules = [body('email').isEmail().normalizeEmail()];

const resetRules = [body('token').notEmpty(), body('newPassword').isLength({ min: 8 })];

const deleteAccountRules = [body('password').notEmpty()];

module.exports = {
  registerRules,
  loginRules,
  refreshRules,
  profileRules,
  passwordRules,
  forgotRules,
  resetRules,
  deleteAccountRules,
};

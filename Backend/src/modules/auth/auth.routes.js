const express = require('express');
const { verifyToken } = require('../../middleware/verifyToken');
const { loginLimiter, registerLimiter, forgotPasswordLimiter } = require('../../middleware/rateLimiter');
const ctrl = require('./auth.controller');
const v = require('./auth.validator');

const router = express.Router();

router.post('/register', registerLimiter, v.registerRules, ctrl.register);
router.post('/login', loginLimiter, v.loginRules, ctrl.login);
router.post('/refresh', v.refreshRules, ctrl.refresh);
router.post('/logout', verifyToken, ctrl.logout);
router.get('/me', verifyToken, ctrl.me);
router.put('/profile', verifyToken, v.profileRules, ctrl.updateProfile);
router.put('/password', verifyToken, v.passwordRules, ctrl.changePassword);
router.post('/forgot-password', forgotPasswordLimiter, v.forgotRules, ctrl.forgotPassword);
router.post('/reset-password', v.resetRules, ctrl.resetPassword);
router.delete('/account', verifyToken, v.deleteAccountRules, ctrl.deleteAccount);

module.exports = router;

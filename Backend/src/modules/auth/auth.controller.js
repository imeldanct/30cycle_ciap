const { validationResult } = require('express-validator');
const { success, fail } = require('../../utils/apiResponse');
const authService = require('./auth.service');

function handleValidation(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    fail(res, 400, 'VALIDATION_ERROR', errors.array({ onlyFirstError: true })[0].msg);
    return true;
  }
  return false;
}

async function register(req, res, next) {
  try {
    if (handleValidation(req, res)) return;
    const user = await authService.register(req.body);
    return success(res, user, 'Registered', 201);
  } catch (e) {
    return next(e);
  }
}

async function login(req, res, next) {
  try {
    if (handleValidation(req, res)) return;
    const out = await authService.login(req.body);
    return success(res, {
      accessToken: out.accessToken,
      refreshToken: out.refreshToken,
      user: out.user,
    });
  } catch (e) {
    return next(e);
  }
}

async function refresh(req, res, next) {
  try {
    if (handleValidation(req, res)) return;
    const out = await authService.refresh(req.body);
    return success(res, out);
  } catch (e) {
    return next(e);
  }
}

async function logout(req, res, next) {
  try {
    const header = req.headers.authorization;
    const token = header?.startsWith('Bearer ') ? header.slice(7) : null;
    if (token) await authService.logout({ accessToken: token });
    return success(res, null, 'Logged out');
  } catch (e) {
    return next(e);
  }
}

async function me(req, res, next) {
  try {
    const user = await authService.getMe(req.user.id);
    return success(res, user);
  } catch (e) {
    return next(e);
  }
}

async function updateProfile(req, res, next) {
  try {
    if (handleValidation(req, res)) return;
    const { displayName, bio, category, location } = req.body;
    const user = await authService.updateProfile(req.user.id, {
      displayName,
      bio,
      category,
      location,
    });
    return success(res, user);
  } catch (e) {
    return next(e);
  }
}

async function changePassword(req, res, next) {
  try {
    if (handleValidation(req, res)) return;
    await authService.changePassword(req.user.id, req.body);
    return success(res, null, 'Password updated');
  } catch (e) {
    return next(e);
  }
}

async function forgotPassword(req, res, next) {
  try {
    if (handleValidation(req, res)) return;
    const out = await authService.forgotPassword(req.body.email);
    return success(res, out, 'If the email exists, reset instructions were sent');
  } catch (e) {
    return next(e);
  }
}

async function resetPassword(req, res, next) {
  try {
    if (handleValidation(req, res)) return;
    await authService.resetPassword(req.body);
    return success(res, null, 'Password reset complete');
  } catch (e) {
    return next(e);
  }
}

async function deleteAccount(req, res, next) {
  try {
    if (handleValidation(req, res)) return;
    await authService.deleteAccount(req.user.id, req.body.password);
    return success(res, null, 'Account deleted');
  } catch (e) {
    return next(e);
  }
}

module.exports = {
  register,
  login,
  refresh,
  logout,
  me,
  updateProfile,
  changePassword,
  forgotPassword,
  resetPassword,
  deleteAccount,
};

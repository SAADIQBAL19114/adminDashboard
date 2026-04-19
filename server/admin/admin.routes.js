const express = require('express');
const { login, logout, getMe, getUsers, updateUserRole, deleteUser } = require('./admin.controller');
const { requireAuth, requireSuperAdmin, requireModerator } = require('../middleware/auth');

const router = express.Router();

router.post('/login',  login);
router.post('/logout', logout);
router.get('/me',      requireAuth, getMe);

// Superadmin-only: user role management
router.get('/users',            requireAuth, requireSuperAdmin, getUsers);
router.patch('/users/:id/role', requireAuth, requireSuperAdmin, updateUserRole);
router.delete('/users/:id',     requireAuth, requireSuperAdmin, deleteUser);

module.exports = router;

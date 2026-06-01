const express = require('express');
const { login, logout, getMe, getUsers, updateUserRole, deleteUser, setTempPassword } = require('./admin.controller');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.post('/login',  login);
router.post('/logout', logout);
router.get('/me',      requireAuth, getMe);

// Admin-only: user management
router.get('/users',                    requireAuth, requireAdmin, getUsers);
router.patch('/users/:id/role',         requireAuth, requireAdmin, updateUserRole);
router.post('/users/:id/temp-password', requireAuth, requireAdmin, setTempPassword);
router.delete('/users/:id',             requireAuth, requireAdmin, deleteUser);

module.exports = router;

const express = require('express');
const { handleSignup, handleLogin, handleSetNewPassword } = require('../controllers/user');

const router = express.Router();

router.post('/signup',       handleSignup);
router.post('/login',        handleLogin);
router.post('/set-password', handleSetNewPassword);

module.exports = router;

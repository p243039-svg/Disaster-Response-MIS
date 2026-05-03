const express = require('express');
const router = express.Router();
const { 
  login, register, forgotPassword, verifyOTP, resetPassword, 
  updateProfile, changePassword, getAlerts 
} = require('../controllers/authController');
const auth = require('../middleware/auth');

router.post('/login', login);
router.post('/register', register);
router.post('/forgot-password', forgotPassword);
router.post('/verify-otp', verifyOTP);
router.post('/reset-password', resetPassword);
router.put('/profile', auth, updateProfile);
router.put('/change-password', auth, changePassword);

router.get('/alerts', auth, getAlerts);

module.exports = router;

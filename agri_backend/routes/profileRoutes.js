const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { getProfile, updateProfile } = require('../controllers/profileController');
const { protect } = require('../middleware/auth');

// Get profile
router.get('/me', protect, getProfile);

// Update profile
router.put(
    '/update',
    protect,
    [
        body('fullName').optional().trim().isLength({ min: 3 }).withMessage('Full name must be at least 3 characters'),
        body('email').optional().isEmail().normalizeEmail().withMessage('Please provide a valid email')
    ],
    updateProfile
);

module.exports = router;

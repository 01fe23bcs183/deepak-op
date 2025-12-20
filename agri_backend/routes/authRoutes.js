const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { 
    register, 
    verifyOtp, 
    login, 
    loginOtp, 
    verifyLoginOtp, 
    forgotPassword, 
    resetPassword, 
    getMe 
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');

/**
 * @swagger
 * components:
 *   schemas:
 *     User:
 *       type: object
 *       required:
 *         - fullName
 *         - email
 *         - phoneNumber
 *         - place
 *         - password
 *       properties:
 *         fullName:
 *           type: string
 *           description: User's full name
 *           example: John Doe
 *         email:
 *           type: string
 *           format: email
 *           description: User's email address
 *           example: john@example.com
 *         phoneNumber:
 *           type: string
 *           description: User's phone number
 *           example: 1234567890
 *         place:
 *           type: string
 *           description: User's location/place
 *           example: New York
 *         password:
 *           type: string
 *           format: password
 *           description: User's password (min 6 characters)
 *           example: password123
 *     Login:
 *       type: object
 *       required:
 *         - email
 *         - password
 *       properties:
 *         email:
 *           type: string
 *           format: email
 *           example: john@example.com
 *         password:
 *           type: string
 *           format: password
 *           example: password123
 *   securitySchemes:
 *     BearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 */

/**
 * @swagger
 * tags:
 *   name: Authentication
 *   description: User authentication and authorization
 */

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/User'
 *     responses:
 *       201:
 *         description: User registered successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: User registered successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     token:
 *                       type: string
 *                       example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *                     user:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: string
 *                         fullName:
 *                           type: string
 *                         email:
 *                           type: string
 *                         phoneNumber:
 *                           type: string
 *                         place:
 *                           type: string
 *                         role:
 *                           type: string
 *       400:
 *         description: Validation error or user already exists
 *       500:
 *         description: Server error
 */
router.post(
    '/register',
    [
        body('fullName').trim().isLength({ min: 3 }).withMessage('Full name must be at least 3 characters'),
        body('mobileNumber').matches(/^[0-9]{10,15}$/).withMessage('Please provide a valid mobile number'),
        body('email').optional().isEmail().normalizeEmail().withMessage('Please provide a valid email'),
        body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
    ],
    register
);

// Verify OTP for registration
router.post(
    '/verify-otp',
    [
        body('tempToken').notEmpty().withMessage('Token is required'),
        body('otp').isLength({ min: 6, max: 6 }).withMessage('OTP must be 6 digits')
    ],
    verifyOtp
);

// Login with password
router.post(
    '/login',
    [
        body('mobileNumber').matches(/^[0-9]{10,15}$/).withMessage('Please provide a valid mobile number'),
        body('password').notEmpty().withMessage('Password is required')
    ],
    login
);

// Request OTP for login
router.post(
    '/login-otp',
    [
        body('mobileNumber').matches(/^[0-9]{10,15}$/).withMessage('Please provide a valid mobile number')
    ],
    loginOtp
);

// Verify login OTP
router.post(
    '/verify-login-otp',
    [
        body('tempToken').notEmpty().withMessage('Token is required'),
        body('otp').isLength({ min: 6, max: 6 }).withMessage('OTP must be 6 digits')
    ],
    verifyLoginOtp
);

// Forgot password - request OTP
router.post(
    '/forgot-password',
    [
        body('mobileNumber').matches(/^[0-9]{10,15}$/).withMessage('Please provide a valid mobile number')
    ],
    forgotPassword
);

// Reset password with OTP
router.post(
    '/reset-password',
    [
        body('tempToken').notEmpty().withMessage('Token is required'),
        body('otp').isLength({ min: 6, max: 6 }).withMessage('OTP must be 6 digits'),
        body('newPassword').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
    ],
    resetPassword
);

/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     summary: Get current logged in user
 *     tags: [Authentication]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: User details retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                     fullName:
 *                       type: string
 *                     email:
 *                       type: string
 *                     phoneNumber:
 *                       type: string
 *                     place:
 *                       type: string
 *                     role:
 *                       type: string
 *                     isActive:
 *                       type: boolean
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *       401:
 *         description: Not authorized
 *       500:
 *         description: Server error
 */
router.get('/me', protect, getMe);

module.exports = router;

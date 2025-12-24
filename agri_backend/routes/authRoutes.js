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
 *     RegisterRequest:
 *       type: object
 *       required:
 *         - fullName
 *         - mobileNumber
 *         - password
 *       properties:
 *         fullName:
 *           type: string
 *           description: User's full name
 *           minLength: 3
 *           example: Ramesh Patil
 *         mobileNumber:
 *           type: string
 *           description: User's mobile number (10-15 digits)
 *           pattern: '^[0-9]{10,15}$'
 *           example: '9876543210'
 *         email:
 *           type: string
 *           format: email
 *           description: User's email address (optional)
 *           example: ramesh@example.com
 *         password:
 *           type: string
 *           format: password
 *           description: User's password (min 6 characters)
 *           minLength: 6
 *           example: password123
 *     VerifyOTPRequest:
 *       type: object
 *       required:
 *         - tempToken
 *         - otp
 *       properties:
 *         tempToken:
 *           type: string
 *           description: Temporary token received from registration/login-otp/forgot-password
 *           example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *         otp:
 *           type: string
 *           description: 6-digit OTP sent to mobile number
 *           pattern: '^[0-9]{6}$'
 *           example: '123456'
 *     LoginRequest:
 *       type: object
 *       required:
 *         - mobileNumber
 *         - password
 *       properties:
 *         mobileNumber:
 *           type: string
 *           description: User's mobile number
 *           pattern: '^[0-9]{10,15}$'
 *           example: '9876543210'
 *         password:
 *           type: string
 *           format: password
 *           example: password123
 *     LoginOTPRequest:
 *       type: object
 *       required:
 *         - mobileNumber
 *       properties:
 *         mobileNumber:
 *           type: string
 *           description: User's mobile number
 *           pattern: '^[0-9]{10,15}$'
 *           example: '9876543210'
 *     ResetPasswordRequest:
 *       type: object
 *       required:
 *         - tempToken
 *         - otp
 *         - newPassword
 *       properties:
 *         tempToken:
 *           type: string
 *           description: Temporary token from forgot-password
 *           example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *         otp:
 *           type: string
 *           description: 6-digit OTP sent to mobile number
 *           pattern: '^[0-9]{6}$'
 *           example: '123456'
 *         newPassword:
 *           type: string
 *           format: password
 *           minLength: 6
 *           example: newpassword123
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
 *     summary: Register a new farmer (Step 1 - Sends OTP to mobile)
 *     description: Register a new user with mobile number. OTP will be sent via SMS to verify the mobile number.
 *     tags: [Authentication]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - fullName
 *               - mobileNumber
 *               - password
 *             properties:
 *               fullName:
 *                 type: string
 *                 description: User's full name
 *                 minLength: 3
 *                 example: "Ramesh Patil"
 *               mobileNumber:
 *                 type: string
 *                 description: User's mobile number (10-15 digits)
 *                 pattern: '^[0-9]{10,15}$'
 *                 example: '9876543210'
 *               email:
 *                 type: string
 *                 format: email
 *                 description: User's email address (optional)
 *                 example: ramesh@example.com
 *               password:
 *                 type: string
 *                 format: password
 *                 description: User's password (min 6 characters)
 *                 minLength: 6
 *                 example: password123
 *     responses:
 *       200:
 *         description: OTP sent successfully to mobile number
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
 *                   example: OTP sent to your mobile number
 *                 tempToken:
 *                   type: string
 *                   description: Temporary token to be used for OTP verification
 *                   example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *       400:
 *         description: Validation error or user already exists
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: User with this mobile number already exists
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

/**
 * @swagger
 * /api/auth/verify-otp:
 *   post:
 *     summary: Verify OTP for registration (Step 2 - Complete registration)
 *     description: Verify the OTP sent to mobile number and complete user registration
 *     tags: [Authentication]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - tempToken
 *               - otp
 *             properties:
 *               tempToken:
 *                 type: string
 *                 description: Temporary token received from registration
 *                 example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *               otp:
 *                 type: string
 *                 description: 6-digit OTP sent to mobile number
 *                 pattern: '^[0-9]{6}$'
 *                 example: '123456'
 *     responses:
 *       201:
 *         description: Registration successful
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
 *                   example: Registration successful
 *                 token:
 *                   type: string
 *                   description: JWT authentication token
 *                   example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *                 user:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                     farmerId:
 *                       type: string
 *                       example: FRM-000001
 *                     fullName:
 *                       type: string
 *                     mobileNumber:
 *                       type: string
 *                     email:
 *                       type: string
 *                     role:
 *                       type: string
 *                       example: farmer
 *       400:
 *         description: Invalid or expired OTP
 *       500:
 *         description: Server error
 */
router.post(
    '/verify-otp',
    [
        body('tempToken').notEmpty().withMessage('Token is required'),
        body('otp').isLength({ min: 6, max: 6 }).withMessage('OTP must be 6 digits')
    ],
    verifyOtp
);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Login with mobile number and password
 *     description: Authenticate user with mobile number and password
 *     tags: [Authentication]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - mobileNumber
 *               - password
 *             properties:
 *               mobileNumber:
 *                 type: string
 *                 description: User's mobile number
 *                 pattern: '^[0-9]{10,15}$'
 *                 example: '9876543210'
 *               password:
 *                 type: string
 *                 format: password
 *                 example: password123
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 token:
 *                   type: string
 *                   example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *                 user:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                     farmerId:
 *                       type: string
 *                     fullName:
 *                       type: string
 *                     mobileNumber:
 *                       type: string
 *                     role:
 *                       type: string
 *       400:
 *         description: Invalid credentials
 *       401:
 *         description: Account is inactive
 *       500:
 *         description: Server error
 */
router.post(
    '/login',
    [
        body('mobileNumber').matches(/^[0-9]{10,15}$/).withMessage('Please provide a valid mobile number'),
        body('password').notEmpty().withMessage('Password is required')
    ],
    login
);

/**
 * @swagger
 * /api/auth/login-otp:
 *   post:
 *     summary: Request OTP for passwordless login (Step 1)
 *     description: Send OTP to mobile number for passwordless login
 *     tags: [Authentication]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - mobileNumber
 *             properties:
 *               mobileNumber:
 *                 type: string
 *                 description: User's mobile number
 *                 pattern: '^[0-9]{10,15}$'
 *                 example: '9876543210'
 *     responses:
 *       200:
 *         description: OTP sent successfully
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
 *                   example: OTP sent to your mobile number
 *                 tempToken:
 *                   type: string
 *                   example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *       400:
 *         description: User not found
 *       500:
 *         description: Server error
 */
router.post(
    '/login-otp',
    [
        body('mobileNumber').matches(/^[0-9]{10,15}$/).withMessage('Please provide a valid mobile number')
    ],
    loginOtp
);

/**
 * @swagger
 * /api/auth/verify-login-otp:
 *   post:
 *     summary: Verify OTP for passwordless login (Step 2)
 *     description: Verify OTP and complete passwordless login
 *     tags: [Authentication]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - tempToken
 *               - otp
 *             properties:
 *               tempToken:
 *                 type: string
 *                 description: Temporary token from login-otp
 *                 example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *               otp:
 *                 type: string
 *                 description: 6-digit OTP sent to mobile number
 *                 pattern: '^[0-9]{6}$'
 *                 example: '123456'
 *     responses:
 *       200:
 *         description: Login successful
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
 *                   example: Login successful
 *                 token:
 *                   type: string
 *                   example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *                 user:
 *                   type: object
 *       400:
 *         description: Invalid or expired OTP
 *       500:
 *         description: Server error
 */
router.post(
    '/verify-login-otp',
    [
        body('tempToken').notEmpty().withMessage('Token is required'),
        body('otp').isLength({ min: 6, max: 6 }).withMessage('OTP must be 6 digits')
    ],
    verifyLoginOtp
);

/**
 * @swagger
 * /api/auth/forgot-password:
 *   post:
 *     summary: Request OTP for password reset (Step 1)
 *     description: Send OTP to mobile number for password reset
 *     tags: [Authentication]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - mobileNumber
 *             properties:
 *               mobileNumber:
 *                 type: string
 *                 description: User's mobile number
 *                 pattern: '^[0-9]{10,15}$'
 *                 example: '9876543210'
 *     responses:
 *       200:
 *         description: OTP sent successfully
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
 *                   example: OTP sent to your mobile number
 *                 tempToken:
 *                   type: string
 *                   example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *       400:
 *         description: User not found
 *       500:
 *         description: Server error
 */
router.post(
    '/forgot-password',
    [
        body('mobileNumber').matches(/^[0-9]{10,15}$/).withMessage('Please provide a valid mobile number')
    ],
    forgotPassword
);

/**
 * @swagger
 * /api/auth/reset-password:
 *   post:
 *     summary: Reset password with OTP (Step 2)
 *     description: Verify OTP and set new password
 *     tags: [Authentication]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - tempToken
 *               - otp
 *               - newPassword
 *             properties:
 *               tempToken:
 *                 type: string
 *                 description: Temporary token from forgot-password
 *                 example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *               otp:
 *                 type: string
 *                 description: 6-digit OTP sent to mobile number
 *                 pattern: '^[0-9]{6}$'
 *                 example: '123456'
 *               newPassword:
 *                 type: string
 *                 format: password
 *                 minLength: 6
 *                 example: newpassword123
 *     responses:
 *       200:
 *         description: Password reset successful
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
 *                   example: Password reset successfully
 *       400:
 *         description: Invalid or expired OTP
 *       500:
 *         description: Server error
 */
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

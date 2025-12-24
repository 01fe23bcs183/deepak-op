const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { validationResult } = require('express-validator');
const { sendOTP } = require('../utils/smsService');

// In-memory OTP storage (replace with Redis in production)
const otpStore = new Map();

// Generate JWT Token
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRE || '7d'
    });
};

// Generate temporary token for OTP verification
const generateTempToken = (data) => {
    return jwt.sign(data, process.env.JWT_SECRET, {
        expiresIn: '10m'
    });
};

// Generate 6-digit OTP
const generateOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

// Store OTP with expiry and send SMS
const storeOTP = async (mobileNumber, otp, purpose) => {
    const key = `${mobileNumber}_${purpose}`;
    otpStore.set(key, {
        otp,
        expiresAt: Date.now() + 10 * 60 * 1000 // 10 minutes
    });

    // Log OTP for development
    console.log(`📱 OTP for ${mobileNumber} (${purpose}): ${otp}`);

    // Send SMS via Malert.io
    try {
        const smsResult = await sendOTP(mobileNumber, otp);
        if (smsResult.success) {
            console.log(`✅ SMS sent successfully to ${mobileNumber}`);
        } else {
            console.log(`⚠️ SMS sending failed for ${mobileNumber}: ${smsResult.error}`);
        }
    } catch (error) {
        console.error(`❌ Error sending SMS to ${mobileNumber}:`, error.message);
    }
};

// Verify OTP
const verifyStoredOTP = (mobileNumber, otp, purpose) => {
    const key = `${mobileNumber}_${purpose}`;
    const stored = otpStore.get(key);
    if (!stored) return false;
    if (Date.now() > stored.expiresAt) {
        otpStore.delete(key);
        return false;
    }
    if (stored.otp !== otp) return false;
    otpStore.delete(key);
    return true;
};

// @desc    Register new user (Step 1: Send OTP)
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { fullName, mobileNumber, email, password } = req.body;

        // Check if mobile number already exists
        const existingMobile = await User.findOne({ mobileNumber });
        if (existingMobile) {
            return res.status(400).json({
                success: false,
                message: 'User with this mobile number already exists'
            });
        }

        // Check if email already exists (if provided)
        if (email) {
            const existingEmail = await User.findOne({ email });
            if (existingEmail) {
                return res.status(400).json({
                    success: false,
                    message: 'User with this email already exists'
                });
            }
        }

        // Generate OTP
        const otp = generateOTP();
        storeOTP(mobileNumber, otp, 'register');

        // Generate temp token
        const tempToken = generateTempToken({
            fullName,
            mobileNumber,
            email,
            password,
            purpose: 'register'
        });

        res.status(200).json({
            success: true,
            message: 'OTP sent to mobile number',
            tempToken,
            otp: process.env.NODE_ENV === 'development' ? otp : undefined
        });
    } catch (error) {
        console.error('Register Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during registration',
            error: error.message
        });
    }
};

// @desc    Verify OTP and complete registration
// @route   POST /api/auth/verify-otp
// @access  Public
exports.verifyOtp = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { tempToken, otp } = req.body;

        let decoded;
        try {
            decoded = jwt.verify(tempToken, process.env.JWT_SECRET);
        } catch (err) {
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired token. Please request a new OTP.'
            });
        }

        if (!verifyStoredOTP(decoded.mobileNumber, otp, decoded.purpose)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired OTP'
            });
        }

        const user = await User.create({
            fullName: decoded.fullName,
            mobileNumber: decoded.mobileNumber,
            email: decoded.email,
            password: decoded.password,
            role: 'farmer'
        });

        const token = generateToken(user._id);

        res.status(201).json({
            success: true,
            message: 'Registration successful',
            token,
            user: {
                id: user._id,
                farmerId: user.farmerId,
                fullName: user.fullName,
                mobileNumber: user.mobileNumber,
                email: user.email,
                role: user.role,
                kycStatus: user.kycStatus
            }
        });
    } catch (error) {
        console.error('Verify OTP Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during OTP verification',
            error: error.message
        });
    }
};

// @desc    Login user with password
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { mobileNumber, password } = req.body;

        const user = await User.findOne({ mobileNumber }).select('+password');
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid mobile number or password'
            });
        }

        if (!user.isActive) {
            return res.status(401).json({
                success: false,
                message: 'Your account has been disabled. Please contact support.'
            });
        }

        const isPasswordMatch = await user.comparePassword(password);
        if (!isPasswordMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid mobile number or password'
            });
        }

        user.lastLogin = new Date();
        await user.save();

        const token = generateToken(user._id);

        res.status(200).json({
            success: true,
            message: 'Login successful',
            token,
            user: {
                id: user._id,
                farmerId: user.farmerId,
                fullName: user.fullName,
                mobileNumber: user.mobileNumber,
                email: user.email,
                role: user.role,
                kycStatus: user.kycStatus
            }
        });
    } catch (error) {
        console.error('Login Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during login',
            error: error.message
        });
    }
};

// @desc    Request OTP for login
// @route   POST /api/auth/login-otp
// @access  Public
exports.loginOtp = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { mobileNumber } = req.body;

        const user = await User.findOne({ mobileNumber });
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'No account found with this mobile number'
            });
        }

        if (!user.isActive) {
            return res.status(401).json({
                success: false,
                message: 'Your account has been disabled. Please contact support.'
            });
        }

        const otp = generateOTP();
        storeOTP(mobileNumber, otp, 'login');

        const tempToken = generateTempToken({
            mobileNumber,
            purpose: 'login'
        });

        res.status(200).json({
            success: true,
            message: 'OTP sent',
            tempToken,
            otp: process.env.NODE_ENV === 'development' ? otp : undefined
        });
    } catch (error) {
        console.error('Login OTP Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Verify login OTP
// @route   POST /api/auth/verify-login-otp
// @access  Public
exports.verifyLoginOtp = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { tempToken, otp } = req.body;

        let decoded;
        try {
            decoded = jwt.verify(tempToken, process.env.JWT_SECRET);
        } catch (err) {
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired token. Please request a new OTP.'
            });
        }

        if (!verifyStoredOTP(decoded.mobileNumber, otp, 'login')) {
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired OTP'
            });
        }

        const user = await User.findOne({ mobileNumber: decoded.mobileNumber });
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        user.lastLogin = new Date();
        await user.save();

        const token = generateToken(user._id);

        res.status(200).json({
            success: true,
            message: 'Login successful',
            token,
            user: {
                id: user._id,
                farmerId: user.farmerId,
                fullName: user.fullName,
                mobileNumber: user.mobileNumber,
                email: user.email,
                role: user.role,
                kycStatus: user.kycStatus
            }
        });
    } catch (error) {
        console.error('Verify Login OTP Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Request password reset OTP
// @route   POST /api/auth/forgot-password
// @access  Public
exports.forgotPassword = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { mobileNumber } = req.body;

        const user = await User.findOne({ mobileNumber });
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'No account found with this mobile number'
            });
        }

        const otp = generateOTP();
        storeOTP(mobileNumber, otp, 'reset');

        const tempToken = generateTempToken({
            mobileNumber,
            purpose: 'reset'
        });

        res.status(200).json({
            success: true,
            message: 'OTP sent for password reset',
            tempToken,
            otp: process.env.NODE_ENV === 'development' ? otp : undefined
        });
    } catch (error) {
        console.error('Forgot Password Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Reset password with OTP
// @route   POST /api/auth/reset-password
// @access  Public
exports.resetPassword = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { tempToken, otp, newPassword } = req.body;

        let decoded;
        try {
            decoded = jwt.verify(tempToken, process.env.JWT_SECRET);
        } catch (err) {
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired token. Please request a new OTP.'
            });
        }

        if (!verifyStoredOTP(decoded.mobileNumber, otp, 'reset')) {
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired OTP'
            });
        }

        const user = await User.findOne({ mobileNumber: decoded.mobileNumber });
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        user.password = newPassword;
        await user.save();

        res.status(200).json({
            success: true,
            message: 'Password reset successful. Please login with your new password.'
        });
    } catch (error) {
        console.error('Reset Password Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.id)
            .populate('kycDetailsId')
            .populate('subscriptionId');

        res.status(200).json({
            success: true,
            data: {
                id: user._id,
                farmerId: user.farmerId,
                fullName: user.fullName,
                mobileNumber: user.mobileNumber,
                email: user.email,
                place: user.place,
                role: user.role,
                kycStatus: user.kycStatus,
                isActive: user.isActive,
                lastLogin: user.lastLogin,
                createdAt: user.createdAt,
                kyc: user.kycDetailsId,
                subscription: user.subscriptionId
            }
        });
    } catch (error) {
        console.error('Get Me Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

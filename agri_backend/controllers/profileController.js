const User = require('../models/User');
const KYCDetails = require('../models/KYCDetails');
const Subscription = require('../models/Subscription');
const DeviceInventory = require('../models/DeviceInventory');
const { validationResult } = require('express-validator');

// @desc    Get user profile with all details
// @route   GET /api/profile/me
// @access  Private
exports.getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id)
            .select('-password');

        const kyc = await KYCDetails.findOne({ userId: req.user._id });
        const subscription = await Subscription.findOne({ userId: req.user._id });
        const devices = await DeviceInventory.find({ claimed_by: req.user._id });

        res.status(200).json({
            success: true,
            user: {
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
                createdAt: user.createdAt
            },
            kyc,
            subscription,
            devices
        });
    } catch (error) {
        console.error('Get Profile Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Update user profile
// @route   PUT /api/profile/update
// @access  Private
exports.updateProfile = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { fullName, email, place } = req.body;

        const user = await User.findById(req.user._id);

        if (fullName) user.fullName = fullName;
        if (email) {
            // Check if email is already taken
            const existingEmail = await User.findOne({ email, _id: { $ne: req.user._id } });
            if (existingEmail) {
                return res.status(400).json({
                    success: false,
                    message: 'Email already in use'
                });
            }
            user.email = email;
        }
        if (place) user.place = place;

        await user.save();

        res.status(200).json({
            success: true,
            message: 'Profile updated successfully',
            user: {
                id: user._id,
                farmerId: user.farmerId,
                fullName: user.fullName,
                mobileNumber: user.mobileNumber,
                email: user.email,
                place: user.place,
                role: user.role
            }
        });
    } catch (error) {
        console.error('Update Profile Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

const User = require('../models/User');
const KYCDetails = require('../models/KYCDetails');
const Subscription = require('../models/Subscription');
const CropLibrary = require('../models/CropLibrary');
const MasterData = require('../models/MasterData');
const DeviceInventory = require('../models/DeviceInventory');
const DeviceData = require('../models/DeviceData');
const Alert = require('../models/Alert');
const { validationResult } = require('express-validator');
const QRCode = require('qrcode');
const path = require('path');
const fs = require('fs').promises;

// ==================== USER MANAGEMENT ====================

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (Admin)
exports.getAllUsers = async (req, res) => {
    try {
        const { role, kycStatus, search, page = 1, limit = 20 } = req.query;

        let filter = { role: { $ne: 'admin' } }; // Exclude admin users

        if (role) filter.role = role;
        if (kycStatus) filter.kycStatus = kycStatus;

        if (search) {
            filter.$or = [
                { fullName: { $regex: search, $options: 'i' } },
                { mobileNumber: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { farmerId: { $regex: search, $options: 'i' } }
            ];
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);
        const total = await User.countDocuments(filter);

        const users = await User.find(filter)
            .select('-password')
            .skip(skip)
            .limit(parseInt(limit))
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            users,
            pagination: {
                total,
                page: parseInt(page),
                pages: Math.ceil(total / parseInt(limit))
            }
        });
    } catch (error) {
        console.error('Get All Users Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Get single user
// @route   GET /api/admin/users/:userId
// @access  Private (Admin)
exports.getUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.userId)
            .select('-password')
            .populate('kycDetailsId')
            .populate('subscriptionId');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        const devices = await DeviceInventory.find({ claimed_by: user._id });

        res.status(200).json({
            success: true,
            user,
            devices
        });
    } catch (error) {
        console.error('Get User Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Update user status
// @route   PUT /api/admin/users/:userId/status
// @access  Private (Admin)
exports.updateUserStatus = async (req, res) => {
    try {
        const { isActive } = req.body;

        const user = await User.findById(req.params.userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        user.isActive = isActive;
        await user.save();

        res.status(200).json({
            success: true,
            message: `User ${isActive ? 'activated' : 'deactivated'} successfully`
        });
    } catch (error) {
        console.error('Update User Status Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// ==================== KYC MANAGEMENT ====================

// @desc    Get pending KYC applications
// @route   GET /api/admin/kyc/pending
// @access  Private (Admin)
exports.getPendingKYC = async (req, res) => {
    try {
        const { page = 1, limit = 20 } = req.query;

        const filter = { status: 'submitted' };
        const skip = (parseInt(page) - 1) * parseInt(limit);
        const total = await KYCDetails.countDocuments(filter);

        const kycList = await KYCDetails.find(filter)
            .populate('userId', 'fullName mobileNumber email farmerId')
            .skip(skip)
            .limit(parseInt(limit))
            .sort({ submittedAt: 1 });

        res.status(200).json({
            success: true,
            kycList,
            pagination: {
                total,
                page: parseInt(page),
                pages: Math.ceil(total / parseInt(limit))
            }
        });
    } catch (error) {
        console.error('Get Pending KYC Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Verify/Reject KYC
// @route   PUT /api/admin/kyc/:kycId/verify
// @access  Private (Admin)
exports.verifyKYC = async (req, res) => {
    try {
        const { status, rejectionReason } = req.body;

        if (!['verified', 'rejected'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Status must be verified or rejected'
            });
        }

        const kyc = await KYCDetails.findById(req.params.kycId);

        if (!kyc) {
            return res.status(404).json({
                success: false,
                message: 'KYC not found'
            });
        }

        kyc.status = status;
        kyc.verifiedBy = req.user._id;
        kyc.verifiedAt = new Date();

        if (status === 'rejected') {
            kyc.rejectionReason = rejectionReason || 'No reason provided';
        }

        await kyc.save();

        // Update user KYC status
        await User.findByIdAndUpdate(kyc.userId, {
            kycStatus: status
        });

        // If KYC is verified, automatically create a 1-year Basic subscription
        let subscription = null;
        if (status === 'verified') {
            // Check if user already has an active subscription
            const existingSub = await Subscription.findOne({
                userId: kyc.userId,
                status: 'Active'
            });

            if (!existingSub) {
                const startDate = new Date();
                const endDate = new Date();
                endDate.setFullYear(endDate.getFullYear() + 1); // 1-year subscription

                subscription = await Subscription.create({
                    userId: kyc.userId,
                    planType: 'Basic',
                    planDetails: Subscription.getPlanDetails('Basic'),
                    startDate,
                    endDate,
                    status: 'Active',
                    autoRenew: false,
                    createdBy: req.user._id
                });

                // Update user with subscription reference
                await User.findByIdAndUpdate(kyc.userId, {
                    subscriptionId: subscription._id
                });

                // Create alert for subscription activation
                await Alert.create({
                    userId: kyc.userId,
                    alertType: 'subscription',
                    severity: 'info',
                    title: 'Free 1-Year Subscription Activated',
                    message: 'Congratulations! Your KYC has been verified and you have received a free 1-year Basic subscription.'
                });
            }
        }

        // Create alert for KYC status
        await Alert.create({
            userId: kyc.userId,
            alertType: 'system',
            severity: status === 'verified' ? 'info' : 'warning',
            title: `KYC ${status === 'verified' ? 'Approved' : 'Rejected'}`,
            message: status === 'verified' 
                ? 'Your KYC has been verified successfully.' 
                : `Your KYC has been rejected. Reason: ${kyc.rejectionReason}`
        });

        res.status(200).json({
            success: true,
            message: `KYC ${status} successfully`,
            subscription: subscription ? {
                id: subscription._id,
                planType: subscription.planType,
                startDate: subscription.startDate,
                endDate: subscription.endDate
            } : null
        });
    } catch (error) {
        console.error('Verify KYC Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// ==================== DEVICE MANAGEMENT ====================

// @desc    Get all devices
// @route   GET /api/admin/devices
// @access  Private (Admin)
exports.getAllDevices = async (req, res) => {
    try {
        const { status, page = 1, limit = 20 } = req.query;

        let filter = {};
        if (status) filter.status = status;

        const skip = (parseInt(page) - 1) * parseInt(limit);
        const total = await DeviceInventory.countDocuments(filter);

        const devices = await DeviceInventory.find(filter)
            .populate('claimed_by', 'fullName mobileNumber farmerId')
            .skip(skip)
            .limit(parseInt(limit))
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            devices,
            pagination: {
                total,
                page: parseInt(page),
                pages: Math.ceil(total / parseInt(limit))
            }
        });
    } catch (error) {
        console.error('Get All Devices Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Assign device to user
// @route   POST /api/admin/devices/:deviceId/assign
// @access  Private (Admin)
exports.assignDevice = async (req, res) => {
    try {
        const { userId, plotInfo } = req.body;

        const device = await DeviceInventory.findById(req.params.deviceId);

        if (!device) {
            return res.status(404).json({
                success: false,
                message: 'Device not found'
            });
        }

        if (device.status === 'claimed') {
            return res.status(400).json({
                success: false,
                message: 'Device is already assigned'
            });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        device.claimed_by = userId;
        device.status = 'claimed';
        device.claimed_at = new Date();
        if (plotInfo) device.plotInfo = plotInfo;
        await device.save();

        // Create alert for user
        await Alert.create({
            userId,
            deviceId: device._id,
            alertType: 'device',
            severity: 'info',
            title: 'Device Assigned',
            message: `Device ${device.device_id} has been assigned to you.`
        });

        res.status(200).json({
            success: true,
            message: 'Device assigned successfully'
        });
    } catch (error) {
        console.error('Assign Device Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Unassign device
// @route   POST /api/admin/devices/:deviceId/unassign
// @access  Private (Admin)
exports.unassignDevice = async (req, res) => {
    try {
        const device = await DeviceInventory.findById(req.params.deviceId);

        if (!device) {
            return res.status(404).json({
                success: false,
                message: 'Device not found'
            });
        }

        const previousUser = device.claimed_by;

        device.claimed_by = null;
        device.status = 'unclaimed';
        device.claimed_at = null;
        device.plotInfo = null;
        await device.save();

        if (previousUser) {
            await Alert.create({
                userId: previousUser,
                deviceId: device._id,
                alertType: 'device',
                severity: 'warning',
                title: 'Device Unassigned',
                message: `Device ${device.device_id} has been unassigned from your account.`
            });
        }

        res.status(200).json({
            success: true,
            message: 'Device unassigned successfully'
        });
    } catch (error) {
        console.error('Unassign Device Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Add new device to inventory
// @route   POST /api/admin/devices
// @access  Private (Admin)
exports.addDevice = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { device_id, device_name, device_type, location } = req.body;

        // Check if device already exists
        const existingDevice = await DeviceInventory.findOne({ device_id }).populate('created_by', 'fullName');
        if (existingDevice) {
            return res.status(400).json({
                success: false,
                message: `Device with ID "${device_id}" already exists`,
                error: {
                    type: 'DUPLICATE_DEVICE',
                    details: {
                        deviceId: existingDevice.device_id,
                        deviceName: existingDevice.device_name,
                        registeredOn: existingDevice.createdAt,
                        registeredBy: existingDevice.created_by?.fullName || 'Unknown'
                    },
                    suggestion: 'Please use a different device ID or check if this device was already registered.'
                }
            });
        }

        // Generate QR code data (JSON format with device information)
        const qrData = JSON.stringify({
            device_id,
            device_name,
            device_type,
            claim_url: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/device-setup?id=${device_id}`
        });

        // Generate QR code as base64 data URL
        const qrCodeDataURL = await QRCode.toDataURL(qrData, {
            errorCorrectionLevel: 'H',
            type: 'image/png',
            quality: 0.92,
            margin: 1,
            width: 400,
            color: {
                dark: '#000000',
                light: '#FFFFFF'
            }
        });

        const device = await DeviceInventory.create({
            device_id,
            device_name,
            device_type,
            location,
            status: 'unclaimed',
            created_by: req.user._id,  // Admin user who is registering the device
            qr_code: qrCodeDataURL,
            qr_code_url: qrCodeDataURL  // Store the same base64 data URL
        });

        res.status(201).json({
            success: true,
            message: 'Device added successfully',
            device
        });
    } catch (error) {
        console.error('Add Device Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Update device
// @route   PUT /api/admin/devices/:deviceId
// @access  Private (Admin)
exports.updateDevice = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { device_name, device_type } = req.body;

        const device = await DeviceInventory.findById(req.params.deviceId);

        if (!device) {
            return res.status(404).json({
                success: false,
                message: 'Device not found'
            });
        }

        device.device_name = device_name;
        device.device_type = device_type;
        await device.save();

        res.status(200).json({
            success: true,
            message: 'Device updated successfully',
            device
        });
    } catch (error) {
        console.error('Update Device Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Delete device
// @route   DELETE /api/admin/devices/:deviceId
// @access  Private (Admin)
exports.deleteDevice = async (req, res) => {
    try {
        const device = await DeviceInventory.findById(req.params.deviceId);

        if (!device) {
            return res.status(404).json({
                success: false,
                message: 'Device not found'
            });
        }

        // Check if device is claimed
        if (device.is_claimed) {
            return res.status(400).json({
                success: false,
                message: 'Cannot delete a claimed device. Please unclaim it first.'
            });
        }

        await DeviceInventory.findByIdAndDelete(req.params.deviceId);

        res.status(200).json({
            success: true,
            message: 'Device deleted successfully'
        });
    } catch (error) {
        console.error('Delete Device Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// ==================== SUBSCRIPTION MANAGEMENT ====================

// @desc    Get all subscriptions
// @route   GET /api/admin/subscriptions
// @access  Private (Admin)
exports.getAllSubscriptions = async (req, res) => {
    try {
        const { status, planType, page = 1, limit = 20 } = req.query;

        let filter = {};
        if (status) filter.status = status;
        if (planType) filter.planType = planType;

        const skip = (parseInt(page) - 1) * parseInt(limit);
        const total = await Subscription.countDocuments(filter);

        const subscriptions = await Subscription.find(filter)
            .populate('userId', 'fullName mobileNumber farmerId')
            .skip(skip)
            .limit(parseInt(limit))
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            subscriptions,
            pagination: {
                total,
                page: parseInt(page),
                pages: Math.ceil(total / parseInt(limit))
            }
        });
    } catch (error) {
        console.error('Get All Subscriptions Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Create subscription for user
// @route   POST /api/admin/subscriptions
// @access  Private (Admin)
exports.createSubscription = async (req, res) => {
    try {
        const { userId, planType, duration } = req.body;

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Check for existing active subscription
        const existingSub = await Subscription.findOne({
            userId,
            status: 'active'
        });

        if (existingSub) {
            return res.status(400).json({
                success: false,
                message: 'User already has an active subscription'
            });
        }

        const startDate = new Date();
        const endDate = new Date();
        endDate.setMonth(endDate.getMonth() + (duration || 1));

        const subscription = await Subscription.create({
            userId,
            planType,
            startDate,
            endDate,
            status: 'active',
            features: Subscription.getPlanDetails(planType)
        });

        // Update user with subscription reference
        await User.findByIdAndUpdate(userId, {
            subscriptionId: subscription._id
        });

        // Create alert for user
        await Alert.create({
            userId,
            alertType: 'subscription',
            severity: 'info',
            title: 'Subscription Activated',
            message: `Your ${planType} subscription has been activated.`
        });

        res.status(201).json({
            success: true,
            message: 'Subscription created successfully',
            subscription
        });
    } catch (error) {
        console.error('Create Subscription Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Update subscription
// @route   PUT /api/admin/subscriptions/:subscriptionId
// @access  Private (Admin)
exports.updateSubscription = async (req, res) => {
    try {
        const { status, planType, endDate } = req.body;

        const subscription = await Subscription.findById(req.params.subscriptionId);

        if (!subscription) {
            return res.status(404).json({
                success: false,
                message: 'Subscription not found'
            });
        }

        if (status) subscription.status = status;
        if (planType) {
            subscription.planType = planType;
            subscription.features = Subscription.getPlanDetails(planType);
        }
        if (endDate) subscription.endDate = new Date(endDate);

        await subscription.save();

        res.status(200).json({
            success: true,
            message: 'Subscription updated successfully',
            subscription
        });
    } catch (error) {
        console.error('Update Subscription Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// ==================== CROP LIBRARY MANAGEMENT ====================

// @desc    Add crop to library
// @route   POST /api/admin/crops
// @access  Private (Admin)
exports.addCrop = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const cropData = req.body;

        // Check if crop already exists
        const existingCrop = await CropLibrary.findOne({ cropId: cropData.cropId });
        if (existingCrop) {
            return res.status(400).json({
                success: false,
                message: 'Crop with this ID already exists'
            });
        }

        const crop = await CropLibrary.create(cropData);

        res.status(201).json({
            success: true,
            message: 'Crop added successfully',
            crop
        });
    } catch (error) {
        console.error('Add Crop Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Update crop
// @route   PUT /api/admin/crops/:cropId
// @access  Private (Admin)
exports.updateCrop = async (req, res) => {
    try {
        const crop = await CropLibrary.findOne({ cropId: req.params.cropId });

        if (!crop) {
            return res.status(404).json({
                success: false,
                message: 'Crop not found'
            });
        }

        const updates = req.body;
        Object.keys(updates).forEach(key => {
            crop[key] = updates[key];
        });

        await crop.save();

        res.status(200).json({
            success: true,
            message: 'Crop updated successfully',
            crop
        });
    } catch (error) {
        console.error('Update Crop Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Delete crop
// @route   DELETE /api/admin/crops/:cropId
// @access  Private (Admin)
exports.deleteCrop = async (req, res) => {
    try {
        const crop = await CropLibrary.findOne({ cropId: req.params.cropId });

        if (!crop) {
            return res.status(404).json({
                success: false,
                message: 'Crop not found'
            });
        }

        // Soft delete
        crop.isActive = false;
        await crop.save();

        res.status(200).json({
            success: true,
            message: 'Crop deleted successfully'
        });
    } catch (error) {
        console.error('Delete Crop Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// ==================== MASTER DATA MANAGEMENT ====================

// @desc    Get all master data
// @route   GET /api/admin/master-data
// @access  Private (Admin)
exports.getAllMasterData = async (req, res) => {
    try {
        const { type } = req.query;

        let filter = { isActive: true };
        if (type) filter.type = type;

        const masterData = await MasterData.find(filter).sort({ order: 1, name: 1 });

        res.status(200).json({
            success: true,
            masterData
        });
    } catch (error) {
        console.error('Get All Master Data Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Add master data
// @route   POST /api/admin/master-data
// @access  Private (Admin)
exports.addMasterData = async (req, res) => {
    try {
        const { type, name, description, metadata, order } = req.body;

        // Validate required fields
        if (!type || !name) {
            return res.status(400).json({
                success: false,
                message: 'Type and name are required'
            });
        }

        const masterData = await MasterData.create({
            type,
            name,
            description,
            metadata,
            order,
            createdBy: req.user._id
        });

        res.status(201).json({
            success: true,
            message: 'Master data added successfully',
            masterData
        });
    } catch (error) {
        console.error('Add Master Data Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Update master data
// @route   PUT /api/admin/master-data/:id
// @access  Private (Admin)
exports.updateMasterData = async (req, res) => {
    try {
        const masterData = await MasterData.findById(req.params.id);

        if (!masterData) {
            return res.status(404).json({
                success: false,
                message: 'Master data not found'
            });
        }

        const { name, description, metadata, order, isActive } = req.body;

        if (name) masterData.name = name;
        if (description) masterData.description = description;
        if (metadata) masterData.metadata = metadata;
        if (order !== undefined) masterData.order = order;
        if (isActive !== undefined) masterData.isActive = isActive;
        masterData.lastUpdatedBy = req.user._id;

        await masterData.save();

        res.status(200).json({
            success: true,
            message: 'Master data updated successfully',
            masterData
        });
    } catch (error) {
        console.error('Update Master Data Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Delete master data
// @route   DELETE /api/admin/master-data/:id
// @access  Private (Admin)
exports.deleteMasterData = async (req, res) => {
    try {
        const masterData = await MasterData.findById(req.params.id);

        if (!masterData) {
            return res.status(404).json({
                success: false,
                message: 'Master data not found'
            });
        }

        // Soft delete
        masterData.isActive = false;
        await masterData.save();

        res.status(200).json({
            success: true,
            message: 'Master data deleted successfully'
        });
    } catch (error) {
        console.error('Delete Master Data Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// ==================== ANALYTICS ====================

// @desc    Get dashboard analytics
// @route   GET /api/admin/analytics/dashboard
// @access  Private (Admin)
exports.getDashboardAnalytics = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments({ role: 'farmer' });
        const activeUsers = await User.countDocuments({ role: 'farmer', isActive: true });
        const verifiedKYC = await User.countDocuments({ role: 'farmer', kycStatus: 'verified' });
        const pendingKYC = await KYCDetails.countDocuments({ status: 'submitted' });

        const totalDevices = await DeviceInventory.countDocuments();
        const claimedDevices = await DeviceInventory.countDocuments({ status: 'claimed' });
        const activeDevices = await DeviceInventory.countDocuments({ 
            status: 'claimed',
            last_seen: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
        });

        const activeSubscriptions = await Subscription.countDocuments({ status: 'active' });
        const subscriptionsByPlan = await Subscription.aggregate([
            { $match: { status: 'active' } },
            { $group: { _id: '$planType', count: { $sum: 1 } } }
        ]);

        const totalAlerts = await Alert.countDocuments();
        const unreadAlerts = await Alert.countDocuments({ isRead: false });

        // Recent registrations (last 7 days)
        const recentRegistrations = await User.countDocuments({
            role: 'farmer',
            createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
        });

        res.status(200).json({
            success: true,
            analytics: {
                users: {
                    total: totalUsers,
                    active: activeUsers,
                    verifiedKYC,
                    pendingKYC,
                    recentRegistrations
                },
                devices: {
                    total: totalDevices,
                    claimed: claimedDevices,
                    active: activeDevices,
                    unclaimed: totalDevices - claimedDevices
                },
                subscriptions: {
                    active: activeSubscriptions,
                    byPlan: subscriptionsByPlan
                },
                alerts: {
                    total: totalAlerts,
                    unread: unreadAlerts
                }
            }
        });
    } catch (error) {
        console.error('Get Dashboard Analytics Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

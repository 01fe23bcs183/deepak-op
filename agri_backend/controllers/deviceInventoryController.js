const DeviceInventory = require('../models/DeviceInventory');
const QRCode = require('qrcode');
const { validationResult } = require('express-validator');
const path = require('path');
const fs = require('fs');

// @desc    Register new device (Admin only)
// @route   POST /api/devices
// @access  Private/Admin
exports.registerDevice = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { device_id, device_name, device_type, description } = req.body;

        // Check if device already exists
        const existingDevice = await DeviceInventory.findOne({ device_id });
        if (existingDevice) {
            return res.status(400).json({
                success: false,
                message: 'Device with this ID already exists'
            });
        }

        // Create device
        const device = await DeviceInventory.create({
            device_id,
            device_name,
            device_type,
            description,
            isActive: req.body.isActive !== undefined ? req.body.isActive : true,
            created_by: req.user._id
        });

        // Generate QR Code
        const qrData = JSON.stringify({
            device_id: device.device_id,
            device_name: device.device_name,
            verification_url: `${process.env.APP_URL || 'http://localhost:5000'}/api/devices/verify/${device.device_id}`
        });

        // Create QR codes directory if it doesn't exist
        const qrDir = path.join(__dirname, '..', 'public', 'qrcodes');
        if (!fs.existsSync(qrDir)) {
            fs.mkdirSync(qrDir, { recursive: true });
        }

        // Generate QR code as base64
        const qrCodeBase64 = await QRCode.toDataURL(qrData);

        // Also save as file
        const qrFileName = `device_${device.device_id}_${Date.now()}.png`;
        const qrFilePath = path.join(qrDir, qrFileName);
        await QRCode.toFile(qrFilePath, qrData);

        // Update device with QR code info
        device.qr_code = qrCodeBase64;
        device.qr_code_url = `/qrcodes/${qrFileName}`;
        await device.save();

        res.status(201).json({
            success: true,
            message: 'Device registered successfully',
            data: {
                device: {
                    id: device._id,
                    device_id: device.device_id,
                    device_name: device.device_name,
                    device_type: device.device_type,
                    description: device.description,
                    isActive: device.isActive,
                    qr_code: device.qr_code,
                    qr_code_url: device.qr_code_url,
                    is_claimed: device.is_claimed,
                    createdAt: device.createdAt
                }
            }
        });
    } catch (error) {
        console.error('Register Device Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during device registration',
            error: error.message
        });
    }
};

// @desc    Get all devices (Admin only)
// @route   GET /api/devices
// @access  Private/Admin
exports.getAllDevices = async (req, res) => {
    try {
        const { isActive, is_claimed, device_type } = req.query;

        let filter = {};
        if (isActive !== undefined) filter.isActive = isActive === 'true';
        if (is_claimed !== undefined) filter.is_claimed = is_claimed === 'true';
        if (device_type) filter.device_type = device_type;

        const devices = await DeviceInventory.find(filter)
            .populate('claimed_by', 'fullName email phoneNumber')
            .populate('created_by', 'fullName email')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: devices.length,
            data: devices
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

// @desc    Get single device (Admin only)
// @route   GET /api/devices/:id
// @access  Private/Admin
exports.getDevice = async (req, res) => {
    try {
        const device = await DeviceInventory.findById(req.params.id)
            .populate('claimed_by', 'fullName email phoneNumber place')
            .populate('created_by', 'fullName email');

        if (!device) {
            return res.status(404).json({
                success: false,
                message: 'Device not found'
            });
        }

        res.status(200).json({
            success: true,
            data: device
        });
    } catch (error) {
        console.error('Get Device Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Update device status (Admin only)
// @route   PUT /api/devices/:id
// @access  Private/Admin
exports.updateDevice = async (req, res) => {
    try {
        const { device_name, device_type, description, isActive } = req.body;

        const device = await DeviceInventory.findById(req.params.id);

        if (!device) {
            return res.status(404).json({
                success: false,
                message: 'Device not found'
            });
        }

        // Update fields
        if (device_name) device.device_name = device_name;
        if (device_type) device.device_type = device_type;
        if (description !== undefined) device.description = description;
        if (isActive !== undefined) device.isActive = isActive;

        await device.save();

        res.status(200).json({
            success: true,
            message: 'Device updated successfully',
            data: device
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

// @desc    Delete device (Admin only)
// @route   DELETE /api/devices/:id
// @access  Private/Admin
exports.deleteDevice = async (req, res) => {
    try {
        const device = await DeviceInventory.findById(req.params.id);

        if (!device) {
            return res.status(404).json({
                success: false,
                message: 'Device not found'
            });
        }

        // Delete QR code file if exists
        if (device.qr_code_url) {
            const qrFilePath = path.join(__dirname, '..', 'public', device.qr_code_url);
            if (fs.existsSync(qrFilePath)) {
                fs.unlinkSync(qrFilePath);
            }
        }

        await device.deleteOne();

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

// @desc    Verify device by scanning QR code (Public/Farmer)
// @route   GET /api/devices/verify/:device_id
// @access  Public
exports.verifyDevice = async (req, res) => {
    try {
        const device = await DeviceInventory.findOne({ device_id: req.params.device_id });

        if (!device) {
            return res.status(404).json({
                success: false,
                message: 'Device not found. Invalid QR code.'
            });
        }

        res.status(200).json({
            success: true,
            data: {
                device_id: device.device_id,
                device_name: device.device_name,
                device_type: device.device_type,
                description: device.description,
                isActive: device.isActive,
                is_claimed: device.is_claimed,
                message: device.isActive
                    ? 'Device is active and ready to use'
                    : 'Device is currently inactive. Please contact administrator.'
            }
        });
    } catch (error) {
        console.error('Verify Device Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Claim device by farmer (After scanning QR)
// @route   POST /api/devices/claim/:device_id
// @access  Private/User
exports.claimDevice = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const device = await DeviceInventory.findOne({ device_id: req.params.device_id });

        if (!device) {
            return res.status(404).json({
                success: false,
                message: 'Device not found'
            });
        }

        if (!device.isActive) {
            return res.status(400).json({
                success: false,
                message: 'Device is inactive. Please contact administrator.'
            });
        }

        if (device.is_claimed) {
            return res.status(400).json({
                success: false,
                message: 'Device has already been claimed by another user'
            });
        }

        const { farm_name, farm_location, crop_type, additional_notes } = req.body;

        // Update device with farmer info
        device.is_claimed = true;
        device.claimed_by = req.user._id;
        device.claimed_at = new Date();
        device.farmer_info = {
            farm_name: farm_name || '',
            farm_location: farm_location || '',
            crop_type: crop_type || '',
            additional_notes: additional_notes || ''
        };

        await device.save();

        res.status(200).json({
            success: true,
            message: 'Device claimed successfully',
            data: {
                device_id: device.device_id,
                device_name: device.device_name,
                claimed_at: device.claimed_at,
                farmer_info: device.farmer_info
            }
        });
    } catch (error) {
        console.error('Claim Device Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Get devices claimed by logged-in farmer
// @route   GET /api/devices/my-devices
// @access  Private/User
exports.getMyDevices = async (req, res) => {
    try {
        const devices = await DeviceInventory.find({ claimed_by: req.user._id })
            .sort({ claimed_at: -1 });

        res.status(200).json({
            success: true,
            count: devices.length,
            data: devices
        });
    } catch (error) {
        console.error('Get My Devices Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

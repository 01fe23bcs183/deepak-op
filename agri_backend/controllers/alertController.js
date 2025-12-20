const Alert = require('../models/Alert');
const { validationResult } = require('express-validator');

// @desc    Get my alerts
// @route   GET /api/alerts/my-alerts
// @access  Private
exports.getMyAlerts = async (req, res) => {
    try {
        const { unreadOnly, page = 1, limit = 20 } = req.query;

        let filter = { userId: req.user._id };

        if (unreadOnly === 'true') {
            filter.isRead = false;
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);
        const total = await Alert.countDocuments(filter);
        const unreadCount = await Alert.countDocuments({ userId: req.user._id, isRead: false });

        const alerts = await Alert.find(filter)
            .skip(skip)
            .limit(parseInt(limit))
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            alerts,
            unreadCount,
            pagination: {
                total,
                page: parseInt(page),
                pages: Math.ceil(total / parseInt(limit))
            }
        });
    } catch (error) {
        console.error('Get My Alerts Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Mark alert as read
// @route   PUT /api/alerts/:alertId/read
// @access  Private
exports.markAsRead = async (req, res) => {
    try {
        const alert = await Alert.findById(req.params.alertId);

        if (!alert) {
            return res.status(404).json({
                success: false,
                message: 'Alert not found'
            });
        }

        // Check ownership
        if (alert.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        alert.isRead = true;
        alert.readAt = new Date();
        await alert.save();

        res.status(200).json({
            success: true,
            message: 'Alert marked as read'
        });
    } catch (error) {
        console.error('Mark As Read Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Mark all alerts as read
// @route   PUT /api/alerts/read-all
// @access  Private
exports.markAllAsRead = async (req, res) => {
    try {
        await Alert.updateMany(
            { userId: req.user._id, isRead: false },
            { isRead: true, readAt: new Date() }
        );

        res.status(200).json({
            success: true,
            message: 'All alerts marked as read'
        });
    } catch (error) {
        console.error('Mark All As Read Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Delete alert
// @route   DELETE /api/alerts/:alertId
// @access  Private
exports.deleteAlert = async (req, res) => {
    try {
        const alert = await Alert.findById(req.params.alertId);

        if (!alert) {
            return res.status(404).json({
                success: false,
                message: 'Alert not found'
            });
        }

        // Check ownership
        if (alert.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        await alert.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Alert deleted'
        });
    } catch (error) {
        console.error('Delete Alert Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

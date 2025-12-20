const express = require('express');
const router = express.Router();
const { getMyAlerts, markAsRead, markAllAsRead, deleteAlert } = require('../controllers/alertController');
const { protect } = require('../middleware/auth');

// Get my alerts
router.get('/my-alerts', protect, getMyAlerts);

// Mark all as read
router.put('/read-all', protect, markAllAsRead);

// Mark single alert as read
router.put('/:alertId/read', protect, markAsRead);

// Delete alert
router.delete('/:alertId', protect, deleteAlert);

module.exports = router;

const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { protect, authorize } = require('../middleware/auth');
const {
    getAllUsers,
    getUser,
    updateUserStatus,
    getPendingKYC,
    verifyKYC,
    getAllDevices,
    assignDevice,
    unassignDevice,
    addDevice,
    updateDevice,
    deleteDevice,
    getAllSubscriptions,
    createSubscription,
    updateSubscription,
    addCrop,
    updateCrop,
    deleteCrop,
    getAllMasterData,
    addMasterData,
    updateMasterData,
    deleteMasterData,
    getDashboardAnalytics
} = require('../controllers/adminController');

// All routes require admin authentication
router.use(protect);
router.use(authorize('admin'));

// ==================== USER MANAGEMENT ====================
router.get('/users', getAllUsers);
router.get('/users/:userId', getUser);
router.put('/users/:userId/status', updateUserStatus);

// ==================== KYC MANAGEMENT ====================
router.get('/kyc/pending', getPendingKYC);
router.put('/kyc/:kycId/verify', verifyKYC);

// ==================== DEVICE MANAGEMENT ====================
router.get('/devices', getAllDevices);
router.post('/devices', [
    body('device_id').notEmpty().withMessage('Device ID is required'),
    body('device_name').notEmpty().withMessage('Device name is required'),
    body('device_type').notEmpty().withMessage('Device type is required')
], addDevice);
router.put('/devices/:deviceId', [
    body('device_name').notEmpty().withMessage('Device name is required'),
    body('device_type').notEmpty().withMessage('Device type is required')
], updateDevice);
router.delete('/devices/:deviceId', deleteDevice);
router.post('/devices/:deviceId/assign', assignDevice);
router.post('/devices/:deviceId/unassign', unassignDevice);

// ==================== SUBSCRIPTION MANAGEMENT ====================
router.get('/subscriptions', getAllSubscriptions);
router.post('/subscriptions', [
    body('userId').notEmpty().withMessage('User ID is required'),
    body('planType').isIn(['Basic', 'Standard', 'Premium']).withMessage('Invalid plan type')
], createSubscription);
router.put('/subscriptions/:subscriptionId', updateSubscription);

// ==================== CROP LIBRARY MANAGEMENT ====================
router.post('/crops', [
    body('cropId').notEmpty().withMessage('Crop ID is required'),
    body('cropName').notEmpty().withMessage('Crop name is required'),
    body('category').notEmpty().withMessage('Category is required')
], addCrop);
router.put('/crops/:cropId', updateCrop);
router.delete('/crops/:cropId', deleteCrop);

// ==================== MASTER DATA MANAGEMENT ====================
router.get('/master-data', getAllMasterData);
router.post('/master-data', [
    body('type').notEmpty().withMessage('Type is required'),
    body('code').notEmpty().withMessage('Code is required'),
    body('name').notEmpty().withMessage('Name is required')
], addMasterData);
router.put('/master-data/:id', updateMasterData);
router.delete('/master-data/:id', deleteMasterData);

// ==================== ANALYTICS ====================
router.get('/analytics/dashboard', getDashboardAnalytics);

module.exports = router;

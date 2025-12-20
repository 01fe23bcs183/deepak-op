const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
    registerDevice,
    getAllDevices,
    getDevice,
    updateDevice,
    deleteDevice,
    verifyDevice,
    claimDevice,
    getMyDevices
} = require('../controllers/deviceInventoryController');
const { protect, authorize } = require('../middleware/auth');

/**
 * @swagger
 * components:
 *   schemas:
 *     DeviceInventory:
 *       type: object
 *       required:
 *         - device_id
 *         - device_name
 *         - device_type
 *       properties:
 *         device_id:
 *           type: string
 *           description: Unique device identifier
 *           example: DEV-001
 *         device_name:
 *           type: string
 *           description: Device name
 *           example: ESP32 Sensor Unit 1
 *         device_type:
 *           type: string
 *           enum: [ESP32, Arduino, Raspberry Pi, Sensor Module, Other]
 *           description: Type of device
 *           example: ESP32
 *         description:
 *           type: string
 *           description: Device description
 *           example: Temperature and humidity sensor
 *         isActive:
 *           type: boolean
 *           description: Device activation status
 *           example: true
 */

/**
 * @swagger
 * tags:
 *   name: Device Inventory
 *   description: Device management for admin and farmers
 */

/**
 * @swagger
 * /api/devices:
 *   post:
 *     summary: Register a new device (Admin only)
 *     tags: [Device Inventory]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - device_id
 *               - device_name
 *               - device_type
 *             properties:
 *               device_id:
 *                 type: string
 *                 example: DEV-001
 *               device_name:
 *                 type: string
 *                 example: ESP32 Sensor Unit 1
 *               device_type:
 *                 type: string
 *                 enum: [ESP32, Arduino, Raspberry Pi, Sensor Module, Other]
 *                 example: ESP32
 *               description:
 *                 type: string
 *                 example: Temperature and humidity sensor
 *               isActive:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       201:
 *         description: Device registered successfully with QR code
 *       400:
 *         description: Validation error or device already exists
 *       401:
 *         description: Not authorized
 *       403:
 *         description: Not authorized (admin only)
 */
router.post(
    '/',
    protect,
    authorize('admin'),
    [
        body('device_id').trim().notEmpty().withMessage('Device ID is required'),
        body('device_name').trim().notEmpty().withMessage('Device name is required'),
        body('device_type').isIn(['ESP32', 'Arduino', 'Raspberry Pi', 'Sensor Module', 'Other']).withMessage('Invalid device type')
    ],
    registerDevice
);

/**
 * @swagger
 * /api/devices:
 *   get:
 *     summary: Get all devices (Admin only)
 *     tags: [Device Inventory]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: isActive
 *         schema:
 *           type: boolean
 *         description: Filter by active status
 *       - in: query
 *         name: is_claimed
 *         schema:
 *           type: boolean
 *         description: Filter by claimed status
 *       - in: query
 *         name: device_type
 *         schema:
 *           type: string
 *         description: Filter by device type
 *     responses:
 *       200:
 *         description: List of all devices
 *       401:
 *         description: Not authorized
 *       403:
 *         description: Not authorized (admin only)
 */
router.get('/', protect, authorize('admin'), getAllDevices);

/**
 * @swagger
 * /api/devices/my-devices:
 *   get:
 *     summary: Get devices claimed by logged-in farmer
 *     tags: [Device Inventory]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of farmer's claimed devices
 *       401:
 *         description: Not authorized
 */
router.get('/my-devices', protect, getMyDevices);

/**
 * @swagger
 * /api/devices/verify/{device_id}:
 *   get:
 *     summary: Verify device by scanning QR code (Public)
 *     tags: [Device Inventory]
 *     parameters:
 *       - in: path
 *         name: device_id
 *         required: true
 *         schema:
 *           type: string
 *         description: Device ID from QR code
 *     responses:
 *       200:
 *         description: Device verification details
 *       404:
 *         description: Device not found
 */
router.get('/verify/:device_id', verifyDevice);

/**
 * @swagger
 * /api/devices/claim/{device_id}:
 *   post:
 *     summary: Claim device after verification (Farmer)
 *     tags: [Device Inventory]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: device_id
 *         required: true
 *         schema:
 *           type: string
 *         description: Device ID from QR code
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               farm_name:
 *                 type: string
 *                 example: Green Valley Farm
 *               farm_location:
 *                 type: string
 *                 example: Maharashtra, India
 *               crop_type:
 *                 type: string
 *                 example: Rice, Wheat
 *               additional_notes:
 *                 type: string
 *                 example: Located in greenhouse section
 *     responses:
 *       200:
 *         description: Device claimed successfully
 *       400:
 *         description: Device inactive or already claimed
 *       401:
 *         description: Not authorized
 *       404:
 *         description: Device not found
 */
router.post(
    '/claim/:device_id',
    protect,
    [
        body('farm_name').optional().trim(),
        body('farm_location').optional().trim(),
        body('crop_type').optional().trim(),
        body('additional_notes').optional().trim()
    ],
    claimDevice
);

/**
 * @swagger
 * /api/devices/{id}:
 *   get:
 *     summary: Get single device details (Admin only)
 *     tags: [Device Inventory]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Device MongoDB ID
 *     responses:
 *       200:
 *         description: Device details
 *       404:
 *         description: Device not found
 *       401:
 *         description: Not authorized
 *       403:
 *         description: Not authorized (admin only)
 */
router.get('/:id', protect, authorize('admin'), getDevice);

/**
 * @swagger
 * /api/devices/{id}:
 *   put:
 *     summary: Update device (Admin only)
 *     tags: [Device Inventory]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Device MongoDB ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               device_name:
 *                 type: string
 *               device_type:
 *                 type: string
 *               description:
 *                 type: string
 *               isActive:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Device updated successfully
 *       404:
 *         description: Device not found
 *       401:
 *         description: Not authorized
 *       403:
 *         description: Not authorized (admin only)
 */
router.put('/:id', protect, authorize('admin'), updateDevice);

/**
 * @swagger
 * /api/devices/{id}:
 *   delete:
 *     summary: Delete device (Admin only)
 *     tags: [Device Inventory]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Device MongoDB ID
 *     responses:
 *       200:
 *         description: Device deleted successfully
 *       404:
 *         description: Device not found
 *       401:
 *         description: Not authorized
 *       403:
 *         description: Not authorized (admin only)
 */
router.delete('/:id', protect, authorize('admin'), deleteDevice);

module.exports = router;

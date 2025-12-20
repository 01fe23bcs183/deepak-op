const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { submitKYC, getMyKYC, updateKYC, addPlot } = require('../controllers/kycController');
const { protect } = require('../middleware/auth');

// Submit KYC
router.post('/submit', protect, submitKYC);

// Get my KYC
router.get('/my-kyc', protect, getMyKYC);

// Update KYC
router.put('/update/:kycId', protect, updateKYC);

// Add plot to KYC
router.post('/add-plot', protect, addPlot);

module.exports = router;

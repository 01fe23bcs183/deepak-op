const KYCDetails = require('../models/KYCDetails');
const User = require('../models/User');
const { validationResult } = require('express-validator');

// @desc    Submit KYC details
// @route   POST /api/kyc/submit
// @access  Private (Farmer)
exports.submitKYC = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const userId = req.user._id;

        // Check if KYC already exists
        let kyc = await KYCDetails.findOne({ userId });
        
        if (kyc && kyc.status === 'verified') {
            return res.status(400).json({
                success: false,
                message: 'KYC already verified. Cannot resubmit.'
            });
        }

        const { identity, contact, address, farmPlots } = req.body;

        if (kyc) {
            // Update existing KYC
            kyc.identity = identity || kyc.identity;
            kyc.contact = contact || kyc.contact;
            kyc.address = address || kyc.address;
            kyc.farmPlots = farmPlots || kyc.farmPlots;
            kyc.status = 'submitted';
            kyc.submittedAt = new Date();
            await kyc.save();
        } else {
            // Create new KYC
            kyc = await KYCDetails.create({
                userId,
                identity,
                contact,
                address,
                farmPlots,
                status: 'submitted',
                submittedAt: new Date()
            });

            // Update user with KYC reference
            await User.findByIdAndUpdate(userId, {
                kycDetailsId: kyc._id,
                kycStatus: 'submitted'
            });
        }

        res.status(201).json({
            success: true,
            message: 'KYC submitted successfully',
            kycId: kyc._id
        });
    } catch (error) {
        console.error('Submit KYC Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during KYC submission',
            error: error.message
        });
    }
};

// @desc    Get my KYC details
// @route   GET /api/kyc/my-kyc
// @access  Private (Farmer)
exports.getMyKYC = async (req, res) => {
    try {
        const kyc = await KYCDetails.findOne({ userId: req.user._id });

        if (!kyc) {
            return res.status(404).json({
                success: false,
                message: 'KYC not found. Please submit your KYC.'
            });
        }

        res.status(200).json({
            success: true,
            kyc
        });
    } catch (error) {
        console.error('Get My KYC Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Update KYC details
// @route   PUT /api/kyc/update/:kycId
// @access  Private (Farmer)
exports.updateKYC = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const kyc = await KYCDetails.findById(req.params.kycId);

        if (!kyc) {
            return res.status(404).json({
                success: false,
                message: 'KYC not found'
            });
        }

        // Check ownership
        if (kyc.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to update this KYC'
            });
        }

        // Cannot update verified KYC
        if (kyc.status === 'verified') {
            return res.status(400).json({
                success: false,
                message: 'Cannot update verified KYC'
            });
        }

        const { identity, contact, address, farmPlots } = req.body;

        if (identity) kyc.identity = identity;
        if (contact) kyc.contact = contact;
        if (address) kyc.address = address;
        if (farmPlots) kyc.farmPlots = farmPlots;

        // If rejected, allow resubmission
        if (kyc.status === 'rejected') {
            kyc.status = 'submitted';
            kyc.submittedAt = new Date();
            kyc.rejectionReason = null;
        }

        await kyc.save();

        // Update user KYC status
        await User.findByIdAndUpdate(req.user._id, {
            kycStatus: kyc.status
        });

        res.status(200).json({
            success: true,
            message: 'KYC updated successfully'
        });
    } catch (error) {
        console.error('Update KYC Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Add a farm plot to KYC
// @route   POST /api/kyc/add-plot
// @access  Private (Farmer)
exports.addPlot = async (req, res) => {
    try {
        const kyc = await KYCDetails.findOne({ userId: req.user._id });

        if (!kyc) {
            return res.status(404).json({
                success: false,
                message: 'KYC not found. Please submit your KYC first.'
            });
        }

        if (kyc.status === 'verified') {
            return res.status(400).json({
                success: false,
                message: 'Cannot add plots to verified KYC. Contact admin.'
            });
        }

        const plotData = req.body;
        kyc.farmPlots.push(plotData);
        await kyc.save();

        res.status(201).json({
            success: true,
            message: 'Plot added successfully',
            plot: kyc.farmPlots[kyc.farmPlots.length - 1]
        });
    } catch (error) {
        console.error('Add Plot Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

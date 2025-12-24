const express = require('express');
const router = express.Router();
const MasterData = require('../models/MasterData');

// @desc    Get public master data by type
// @route   GET /api/master-data
// @access  Public
router.get('/', async (req, res) => {
    try {
        const { type } = req.query;

        let filter = { isActive: true };
        if (type) filter.type = type;

        const masterData = await MasterData.find(filter)
            .select('type name description metadata order')
            .sort({ order: 1, name: 1 });

        // Group by type for easier frontend consumption
        const groupedData = masterData.reduce((acc, item) => {
            if (!acc[item.type]) {
                acc[item.type] = [];
            }
            acc[item.type].push({
                name: item.name,
                description: item.description,
                metadata: item.metadata
            });
            return acc;
        }, {});

        res.status(200).json({
            success: true,
            masterData: type ? masterData : groupedData
        });
    } catch (error) {
        console.error('Get Public Master Data Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// @desc    Get master data by specific type
// @route   GET /api/master-data/:type
// @access  Public
router.get('/:type', async (req, res) => {
    try {
        const { type } = req.params;

        const masterData = await MasterData.find({ type, isActive: true })
            .select('name description metadata order')
            .sort({ order: 1, name: 1 });

        res.status(200).json({
            success: true,
            type,
            data: masterData.map(item => ({
                name: item.name,
                description: item.description,
                metadata: item.metadata
            }))
        });
    } catch (error) {
        console.error('Get Master Data by Type Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

module.exports = router;

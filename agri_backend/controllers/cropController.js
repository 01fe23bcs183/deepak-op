const CropLibrary = require('../models/CropLibrary');

// @desc    Get all crops
// @route   GET /api/crops
// @access  Public
exports.getAllCrops = async (req, res) => {
    try {
        const { search, category, season, page = 1, limit = 20 } = req.query;

        let filter = { isActive: true };

        if (category) {
            filter.category = category;
        }

        if (season) {
            filter.season = { $in: [season] };
        }

        let query = CropLibrary.find(filter);

        if (search) {
            query = CropLibrary.find({
                ...filter,
                $or: [
                    { cropName: { $regex: search, $options: 'i' } },
                    { 'details.scientificName': { $regex: search, $options: 'i' } }
                ]
            });
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);
        const total = await CropLibrary.countDocuments(filter);

        const crops = await query
            .select('cropId cropName icon category season duration description')
            .skip(skip)
            .limit(parseInt(limit))
            .sort({ cropName: 1 });

        res.status(200).json({
            success: true,
            crops,
            pagination: {
                total,
                page: parseInt(page),
                pages: Math.ceil(total / parseInt(limit))
            }
        });
    } catch (error) {
        console.error('Get All Crops Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Get single crop details
// @route   GET /api/crops/:cropId
// @access  Public
exports.getCrop = async (req, res) => {
    try {
        const crop = await CropLibrary.findOne({ 
            cropId: req.params.cropId,
            isActive: true 
        });

        if (!crop) {
            return res.status(404).json({
                success: false,
                message: 'Crop not found'
            });
        }

        res.status(200).json({
            success: true,
            crop
        });
    } catch (error) {
        console.error('Get Crop Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Get crop categories
// @route   GET /api/crops/categories
// @access  Public
exports.getCategories = async (req, res) => {
    try {
        const categories = await CropLibrary.distinct('category', { isActive: true });

        res.status(200).json({
            success: true,
            categories
        });
    } catch (error) {
        console.error('Get Categories Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

const express = require('express');
const router = express.Router();
const { getAllCrops, getCrop, getCategories } = require('../controllers/cropController');

// Get all crops
router.get('/', getAllCrops);

// Get categories
router.get('/categories', getCategories);

// Get single crop
router.get('/:cropId', getCrop);

module.exports = router;

const mongoose = require('mongoose');
const MasterData = require('../models/MasterData');
require('dotenv').config();

const masterDataItems = [
    // States
    { type: 'state', code: 'KA', name: 'Karnataka', order: 1 },
    { type: 'state', code: 'MH', name: 'Maharashtra', order: 2 },
    { type: 'state', code: 'AP', name: 'Andhra Pradesh', order: 3 },
    { type: 'state', code: 'TN', name: 'Tamil Nadu', order: 4 },
    { type: 'state', code: 'KL', name: 'Kerala', order: 5 },
    { type: 'state', code: 'GJ', name: 'Gujarat', order: 6 },
    { type: 'state', code: 'RJ', name: 'Rajasthan', order: 7 },
    { type: 'state', code: 'UP', name: 'Uttar Pradesh', order: 8 },
    { type: 'state', code: 'MP', name: 'Madhya Pradesh', order: 9 },
    { type: 'state', code: 'PB', name: 'Punjab', order: 10 },

    // Soil Types
    { type: 'soilType', code: 'ALLUVIAL', name: 'Alluvial Soil', description: 'Rich in potash, poor in phosphorus' },
    { type: 'soilType', code: 'BLACK', name: 'Black Soil', description: 'Rich in calcium, magnesium, potash' },
    { type: 'soilType', code: 'RED', name: 'Red Soil', description: 'Rich in iron, poor in nitrogen' },
    { type: 'soilType', code: 'LATERITE', name: 'Laterite Soil', description: 'Rich in iron and aluminum' },
    { type: 'soilType', code: 'SANDY', name: 'Sandy Soil', description: 'Low water retention, good drainage' },
    { type: 'soilType', code: 'CLAY', name: 'Clay Soil', description: 'High water retention, poor drainage' },
    { type: 'soilType', code: 'LOAMY', name: 'Loamy Soil', description: 'Ideal for most crops' },

    // Water Sources
    { type: 'waterSource', code: 'BOREWELL', name: 'Borewell', order: 1 },
    { type: 'waterSource', code: 'CANAL', name: 'Canal', order: 2 },
    { type: 'waterSource', code: 'RIVER', name: 'River', order: 3 },
    { type: 'waterSource', code: 'POND', name: 'Pond', order: 4 },
    { type: 'waterSource', code: 'RAINWATER', name: 'Rainwater Harvesting', order: 5 },
    { type: 'waterSource', code: 'TANK', name: 'Tank', order: 6 },

    // Irrigation Methods
    { type: 'irrigationMethod', code: 'DRIP', name: 'Drip Irrigation', description: 'Water-efficient method' },
    { type: 'irrigationMethod', code: 'SPRINKLER', name: 'Sprinkler Irrigation', description: 'Overhead water distribution' },
    { type: 'irrigationMethod', code: 'FLOOD', name: 'Flood Irrigation', description: 'Traditional method' },
    { type: 'irrigationMethod', code: 'FURROW', name: 'Furrow Irrigation', description: 'Channel-based irrigation' },
    { type: 'irrigationMethod', code: 'RAINFED', name: 'Rainfed', description: 'Dependent on rainfall' },

    // Farming Practices
    { type: 'farmingPractice', code: 'ORGANIC', name: 'Organic Farming', description: 'No synthetic chemicals' },
    { type: 'farmingPractice', code: 'CONVENTIONAL', name: 'Conventional Farming', description: 'Uses synthetic inputs' },
    { type: 'farmingPractice', code: 'INTEGRATED', name: 'Integrated Farming', description: 'Combination of methods' },
    { type: 'farmingPractice', code: 'PRECISION', name: 'Precision Farming', description: 'Technology-driven farming' },

    // Seasons
    { type: 'season', code: 'KHARIF', name: 'Kharif', description: 'June to October (Monsoon)' },
    { type: 'season', code: 'RABI', name: 'Rabi', description: 'November to April (Winter)' },
    { type: 'season', code: 'SUMMER', name: 'Summer', description: 'March to June' },
    { type: 'season', code: 'PERENNIAL', name: 'Perennial', description: 'Year-round crops' },

    // Common Problems
    { type: 'problem', code: 'PEST', name: 'Pest Attack', order: 1 },
    { type: 'problem', code: 'DISEASE', name: 'Plant Disease', order: 2 },
    { type: 'problem', code: 'WATER_SHORTAGE', name: 'Water Shortage', order: 3 },
    { type: 'problem', code: 'NUTRIENT_DEFICIENCY', name: 'Nutrient Deficiency', order: 4 },
    { type: 'problem', code: 'WEED', name: 'Weed Infestation', order: 5 },
    { type: 'problem', code: 'WEATHER', name: 'Weather Damage', order: 6 },
    { type: 'problem', code: 'SOIL_DEGRADATION', name: 'Soil Degradation', order: 7 },

    // Languages
    { type: 'language', code: 'EN', name: 'English', order: 1 },
    { type: 'language', code: 'HI', name: 'Hindi', order: 2 },
    { type: 'language', code: 'KN', name: 'Kannada', order: 3 },
    { type: 'language', code: 'TE', name: 'Telugu', order: 4 },
    { type: 'language', code: 'TA', name: 'Tamil', order: 5 },
    { type: 'language', code: 'MR', name: 'Marathi', order: 6 }
];

const seedMasterData = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        let created = 0;
        let skipped = 0;

        for (const item of masterDataItems) {
            const existing = await MasterData.findOne({ type: item.type, code: item.code });
            if (existing) {
                skipped++;
                continue;
            }
            await MasterData.create(item);
            created++;
        }

        console.log(`Master data seeding complete!`);
        console.log(`  Created: ${created}`);
        console.log(`  Skipped (already exists): ${skipped}`);

    } catch (error) {
        console.error('Error seeding master data:', error.message);
    } finally {
        await mongoose.disconnect();
        console.log('Disconnected from MongoDB');
    }
};

seedMasterData();

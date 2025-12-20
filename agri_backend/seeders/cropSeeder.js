const mongoose = require('mongoose');
const CropLibrary = require('../models/CropLibrary');
require('dotenv').config();

const crops = [
    {
        cropId: 'RICE001',
        cropName: 'Rice',
        icon: 'rice',
        category: 'Cereals',
        season: ['Kharif', 'Rabi'],
        duration: '120-150 days',
        description: 'Staple food crop of India',
        details: {
            scientificName: 'Oryza sativa',
            climate: {
                temperature: { min: 20, max: 35, optimal: 25 },
                rainfall: { min: 1000, max: 2000 },
                humidity: { min: 60, max: 80 }
            },
            soil: {
                type: ['Clay', 'Loamy'],
                ph: { min: 5.5, max: 7.0 },
                drainage: 'Poor to moderate'
            },
            cultivation: {
                seedRate: '40-50 kg/ha',
                spacing: '20x15 cm',
                sowingDepth: '2-3 cm',
                nurseryDays: 25
            }
        }
    },
    {
        cropId: 'WHEAT001',
        cropName: 'Wheat',
        icon: 'wheat',
        category: 'Cereals',
        season: ['Rabi'],
        duration: '120-150 days',
        description: 'Major rabi cereal crop',
        details: {
            scientificName: 'Triticum aestivum',
            climate: {
                temperature: { min: 10, max: 25, optimal: 20 },
                rainfall: { min: 500, max: 750 },
                humidity: { min: 50, max: 70 }
            },
            soil: {
                type: ['Loamy', 'Clay Loam'],
                ph: { min: 6.0, max: 7.5 },
                drainage: 'Good'
            },
            cultivation: {
                seedRate: '100-125 kg/ha',
                spacing: '22.5 cm row spacing',
                sowingDepth: '5-6 cm'
            }
        }
    },
    {
        cropId: 'TOMATO001',
        cropName: 'Tomato',
        icon: 'tomato',
        category: 'Vegetables',
        season: ['Kharif', 'Rabi', 'Summer'],
        duration: '90-120 days',
        description: 'Popular vegetable crop',
        details: {
            scientificName: 'Solanum lycopersicum',
            climate: {
                temperature: { min: 15, max: 30, optimal: 22 },
                rainfall: { min: 500, max: 1000 },
                humidity: { min: 50, max: 70 }
            },
            soil: {
                type: ['Sandy Loam', 'Loamy'],
                ph: { min: 6.0, max: 7.0 },
                drainage: 'Good'
            },
            cultivation: {
                seedRate: '400-500 g/ha',
                spacing: '60x45 cm',
                transplantAge: '25-30 days'
            }
        }
    },
    {
        cropId: 'COTTON001',
        cropName: 'Cotton',
        icon: 'cotton',
        category: 'Fiber Crops',
        season: ['Kharif'],
        duration: '150-180 days',
        description: 'Major fiber crop',
        details: {
            scientificName: 'Gossypium hirsutum',
            climate: {
                temperature: { min: 20, max: 35, optimal: 28 },
                rainfall: { min: 600, max: 1200 },
                humidity: { min: 50, max: 70 }
            },
            soil: {
                type: ['Black', 'Alluvial'],
                ph: { min: 6.0, max: 8.0 },
                drainage: 'Good'
            },
            cultivation: {
                seedRate: '15-20 kg/ha',
                spacing: '90x60 cm'
            }
        }
    },
    {
        cropId: 'SUGARCANE001',
        cropName: 'Sugarcane',
        icon: 'sugarcane',
        category: 'Cash Crops',
        season: ['Perennial'],
        duration: '12-18 months',
        description: 'Major sugar producing crop',
        details: {
            scientificName: 'Saccharum officinarum',
            climate: {
                temperature: { min: 20, max: 35, optimal: 28 },
                rainfall: { min: 1500, max: 2500 },
                humidity: { min: 70, max: 85 }
            },
            soil: {
                type: ['Loamy', 'Clay Loam'],
                ph: { min: 6.0, max: 8.0 },
                drainage: 'Good'
            },
            cultivation: {
                seedRate: '40000-50000 setts/ha',
                spacing: '90 cm row spacing'
            }
        }
    },
    {
        cropId: 'MANGO001',
        cropName: 'Mango',
        icon: 'mango',
        category: 'Fruits',
        season: ['Perennial'],
        duration: '3-6 years to fruit',
        description: 'King of fruits',
        details: {
            scientificName: 'Mangifera indica',
            climate: {
                temperature: { min: 24, max: 45, optimal: 30 },
                rainfall: { min: 750, max: 2500 },
                humidity: { min: 50, max: 80 }
            },
            soil: {
                type: ['Alluvial', 'Laterite', 'Red'],
                ph: { min: 5.5, max: 7.5 },
                drainage: 'Good'
            },
            cultivation: {
                spacing: '10x10 m',
                plantingTime: 'July-August'
            }
        }
    },
    {
        cropId: 'GROUNDNUT001',
        cropName: 'Groundnut',
        icon: 'groundnut',
        category: 'Oilseeds',
        season: ['Kharif', 'Rabi'],
        duration: '100-130 days',
        description: 'Major oilseed crop',
        details: {
            scientificName: 'Arachis hypogaea',
            climate: {
                temperature: { min: 20, max: 30, optimal: 25 },
                rainfall: { min: 500, max: 1000 },
                humidity: { min: 50, max: 70 }
            },
            soil: {
                type: ['Sandy Loam', 'Red Sandy'],
                ph: { min: 6.0, max: 7.0 },
                drainage: 'Good'
            },
            cultivation: {
                seedRate: '100-120 kg/ha',
                spacing: '30x10 cm'
            }
        }
    },
    {
        cropId: 'POTATO001',
        cropName: 'Potato',
        icon: 'potato',
        category: 'Vegetables',
        season: ['Rabi'],
        duration: '90-120 days',
        description: 'Major vegetable crop',
        details: {
            scientificName: 'Solanum tuberosum',
            climate: {
                temperature: { min: 15, max: 25, optimal: 20 },
                rainfall: { min: 500, max: 750 },
                humidity: { min: 60, max: 80 }
            },
            soil: {
                type: ['Sandy Loam', 'Loamy'],
                ph: { min: 5.5, max: 6.5 },
                drainage: 'Good'
            },
            cultivation: {
                seedRate: '2000-2500 kg/ha',
                spacing: '60x20 cm'
            }
        }
    },
    {
        cropId: 'ONION001',
        cropName: 'Onion',
        icon: 'onion',
        category: 'Vegetables',
        season: ['Kharif', 'Rabi'],
        duration: '120-150 days',
        description: 'Important spice vegetable',
        details: {
            scientificName: 'Allium cepa',
            climate: {
                temperature: { min: 13, max: 24, optimal: 18 },
                rainfall: { min: 650, max: 750 },
                humidity: { min: 50, max: 70 }
            },
            soil: {
                type: ['Sandy Loam', 'Loamy'],
                ph: { min: 6.0, max: 7.0 },
                drainage: 'Good'
            },
            cultivation: {
                seedRate: '8-10 kg/ha',
                spacing: '15x10 cm'
            }
        }
    },
    {
        cropId: 'CHILLI001',
        cropName: 'Chilli',
        icon: 'chilli',
        category: 'Spices',
        season: ['Kharif', 'Rabi'],
        duration: '150-180 days',
        description: 'Important spice crop',
        details: {
            scientificName: 'Capsicum annuum',
            climate: {
                temperature: { min: 20, max: 30, optimal: 25 },
                rainfall: { min: 600, max: 1200 },
                humidity: { min: 50, max: 70 }
            },
            soil: {
                type: ['Sandy Loam', 'Loamy'],
                ph: { min: 6.0, max: 7.0 },
                drainage: 'Good'
            },
            cultivation: {
                seedRate: '1.5-2 kg/ha',
                spacing: '60x45 cm'
            }
        }
    }
];

const seedCrops = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        let created = 0;
        let skipped = 0;

        for (const crop of crops) {
            const existing = await CropLibrary.findOne({ cropId: crop.cropId });
            if (existing) {
                skipped++;
                continue;
            }
            await CropLibrary.create(crop);
            created++;
        }

        console.log(`Crop library seeding complete!`);
        console.log(`  Created: ${created}`);
        console.log(`  Skipped (already exists): ${skipped}`);

    } catch (error) {
        console.error('Error seeding crops:', error.message);
    } finally {
        await mongoose.disconnect();
        console.log('Disconnected from MongoDB');
    }
};

seedCrops();

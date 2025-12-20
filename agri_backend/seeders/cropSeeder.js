const mongoose = require('mongoose');
const CropLibrary = require('../models/CropLibrary');
require('dotenv').config();

const crops = [
    {
        cropId: 'rice001',
        cropName: 'Rice',
        icon: 'rice',
        category: 'Cereal',
        season: ['Kharif', 'Rabi'],
        duration: '120-150 days',
        description: 'Staple food crop of India',
        details: {
            scientificName: 'Oryza sativa',
            climate: {
                temperature: '20-35°C (optimal 25°C)',
                rainfall: '1000-2000 mm',
                humidity: '60-80%'
            },
            soil: ['Clay', 'Loamy'],
            cultivation: {
                seedRate: '40-50 kg/ha',
                spacing: '20x15 cm',
                depth: '2-3 cm'
            }
        }
    },
    {
        cropId: 'wheat001',
        cropName: 'Wheat',
        icon: 'wheat',
        category: 'Cereal',
        season: ['Rabi'],
        duration: '120-150 days',
        description: 'Major rabi cereal crop',
        details: {
            scientificName: 'Triticum aestivum',
            climate: {
                temperature: '10-25°C (optimal 20°C)',
                rainfall: '500-750 mm',
                humidity: '50-70%'
            },
            soil: ['Loamy', 'Clay Loam'],
            cultivation: {
                seedRate: '100-125 kg/ha',
                spacing: '22.5 cm row spacing',
                depth: '5-6 cm'
            }
        }
    },
    {
        cropId: 'tomato001',
        cropName: 'Tomato',
        icon: 'tomato',
        category: 'Vegetable',
        season: ['Kharif', 'Rabi', 'Summer'],
        duration: '90-120 days',
        description: 'Popular vegetable crop',
        details: {
            scientificName: 'Solanum lycopersicum',
            climate: {
                temperature: '15-30°C (optimal 22°C)',
                rainfall: '500-1000 mm',
                humidity: '50-70%'
            },
            soil: ['Sandy Loam', 'Loamy'],
            cultivation: {
                seedRate: '400-500 g/ha',
                spacing: '60x45 cm'
            }
        }
    },
    {
        cropId: 'cotton001',
        cropName: 'Cotton',
        icon: 'cotton',
        category: 'Fiber',
        season: ['Kharif'],
        duration: '150-180 days',
        description: 'Major fiber crop',
        details: {
            scientificName: 'Gossypium hirsutum',
            climate: {
                temperature: '20-35°C (optimal 28°C)',
                rainfall: '600-1200 mm',
                humidity: '50-70%'
            },
            soil: ['Black', 'Alluvial'],
            cultivation: {
                seedRate: '15-20 kg/ha',
                spacing: '90x60 cm'
            }
        }
    },
    {
        cropId: 'sugarcane001',
        cropName: 'Sugarcane',
        icon: 'sugarcane',
        category: 'Cash Crop',
        season: ['Perennial'],
        duration: '12-18 months',
        description: 'Major sugar producing crop',
        details: {
            scientificName: 'Saccharum officinarum',
            climate: {
                temperature: '20-35°C (optimal 28°C)',
                rainfall: '1500-2500 mm',
                humidity: '70-85%'
            },
            soil: ['Loamy', 'Clay Loam'],
            cultivation: {
                seedRate: '40000-50000 setts/ha',
                spacing: '90 cm row spacing'
            }
        }
    },
    {
        cropId: 'mango001',
        cropName: 'Mango',
        icon: 'mango',
        category: 'Fruit',
        season: ['Perennial'],
        duration: '3-6 years to fruit',
        description: 'King of fruits',
        details: {
            scientificName: 'Mangifera indica',
            climate: {
                temperature: '24-45°C (optimal 30°C)',
                rainfall: '750-2500 mm',
                humidity: '50-80%'
            },
            soil: ['Alluvial', 'Laterite', 'Red'],
            cultivation: {
                spacing: '10x10 m'
            }
        }
    },
    {
        cropId: 'groundnut001',
        cropName: 'Groundnut',
        icon: 'groundnut',
        category: 'Oilseed',
        season: ['Kharif', 'Rabi'],
        duration: '100-130 days',
        description: 'Major oilseed crop',
        details: {
            scientificName: 'Arachis hypogaea',
            climate: {
                temperature: '20-30°C (optimal 25°C)',
                rainfall: '500-1000 mm',
                humidity: '50-70%'
            },
            soil: ['Sandy Loam', 'Red Sandy'],
            cultivation: {
                seedRate: '100-120 kg/ha',
                spacing: '30x10 cm'
            }
        }
    },
    {
        cropId: 'potato001',
        cropName: 'Potato',
        icon: 'potato',
        category: 'Vegetable',
        season: ['Rabi'],
        duration: '90-120 days',
        description: 'Major vegetable crop',
        details: {
            scientificName: 'Solanum tuberosum',
            climate: {
                temperature: '15-25°C (optimal 20°C)',
                rainfall: '500-750 mm',
                humidity: '60-80%'
            },
            soil: ['Sandy Loam', 'Loamy'],
            cultivation: {
                seedRate: '2000-2500 kg/ha',
                spacing: '60x20 cm'
            }
        }
    },
    {
        cropId: 'onion001',
        cropName: 'Onion',
        icon: 'onion',
        category: 'Vegetable',
        season: ['Kharif', 'Rabi'],
        duration: '120-150 days',
        description: 'Important spice vegetable',
        details: {
            scientificName: 'Allium cepa',
            climate: {
                temperature: '13-24°C (optimal 18°C)',
                rainfall: '650-750 mm',
                humidity: '50-70%'
            },
            soil: ['Sandy Loam', 'Loamy'],
            cultivation: {
                seedRate: '8-10 kg/ha',
                spacing: '15x10 cm'
            }
        }
    },
    {
        cropId: 'chilli001',
        cropName: 'Chilli',
        icon: 'chilli',
        category: 'Spice',
        season: ['Kharif', 'Rabi'],
        duration: '150-180 days',
        description: 'Important spice crop',
        details: {
            scientificName: 'Capsicum annuum',
            climate: {
                temperature: '20-30°C (optimal 25°C)',
                rainfall: '600-1200 mm',
                humidity: '50-70%'
            },
            soil: ['Sandy Loam', 'Loamy'],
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

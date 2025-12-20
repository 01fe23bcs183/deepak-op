const mongoose = require('mongoose');

const pestDiseaseSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    symptoms: {
        type: String
    },
    control: [{
        type: String
    }],
    preventiveMeasures: [{
        type: String
    }]
}, { _id: false });

const cropLibrarySchema = new mongoose.Schema({
    cropId: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    cropName: {
        type: String,
        required: true,
        trim: true
    },
    icon: {
        type: String
    },
    category: {
        type: String,
        enum: ['Cereal', 'Vegetable', 'Fruit', 'Fiber', 'Cash Crop', 'Pulse', 'Oilseed', 'Spice', 'Other'],
        required: true
    },
    season: [{
        type: String,
        enum: ['Kharif', 'Rabi', 'Summer', 'Perennial']
    }],
    duration: {
        type: String
    },
    description: {
        type: String
    },
    details: {
        scientificName: {
            type: String
        },
        family: {
            type: String
        },
        origin: {
            type: String
        },
        climate: {
            temperature: {
                type: String
            },
            rainfall: {
                type: String
            },
            humidity: {
                type: String
            },
            altitudeRange: {
                type: String
            }
        },
        soil: {
            type: [{
                type: String
            }],
            phRange: {
                type: String
            },
            drainage: {
                type: String
            }
        },
        cultivation: {
            landPreparation: [{
                type: String
            }],
            seedRate: {
                type: String
            },
            seedTreatment: [{
                type: String
            }],
            sowingMethod: {
                type: String
            },
            spacing: {
                type: String
            },
            depth: {
                type: String
            }
        },
        irrigation: {
            method: [{
                type: String
            }],
            frequency: {
                type: String
            },
            criticalStages: [{
                type: String
            }],
            waterRequirement: {
                type: String
            }
        },
        fertilization: {
            basalDose: {
                type: String
            },
            topDressing: [{
                type: String
            }],
            organic: [{
                type: String
            }],
            micronutrients: [{
                type: String
            }]
        },
        pests: [pestDiseaseSchema],
        diseases: [pestDiseaseSchema],
        harvesting: {
            maturityIndicators: [{
                type: String
            }],
            harvestingMethod: {
                type: String
            },
            yieldPerAcre: {
                type: String
            },
            postHarvest: [{
                type: String
            }],
            storage: {
                type: String
            }
        }
    },
    isActive: {
        type: Boolean,
        default: true
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    lastUpdatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, {
    timestamps: true
});

// Index for search
cropLibrarySchema.index({ cropName: 'text', category: 'text', 'details.scientificName': 'text' });

module.exports = mongoose.model('CropLibrary', cropLibrarySchema);

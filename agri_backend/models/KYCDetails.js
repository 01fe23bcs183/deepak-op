const mongoose = require('mongoose');
const { getMainDB } = require('../database/multiConnection');

const cropSchema = new mongoose.Schema({
    cropName: {
        type: String,
        required: true
    },
    variety: {
        type: String
    },
    season: {
        type: String,
        enum: ['Kharif', 'Rabi', 'Summer', 'Perennial']
    },
    harvestWindow: {
        type: String
    },
    majorProblems: [{
        type: String
    }],
    isPrimary: {
        type: Boolean,
        default: false
    }
}, { _id: false });

const farmPlotSchema = new mongoose.Schema({
    plotId: {
        type: String
    },
    ownershipType: {
        type: String,
        enum: ['Owner', 'Tenant', 'Lease', 'Sharecropper']
    },
    totalArea: {
        type: Number
    },
    areaUnit: {
        type: String,
        enum: ['acres', 'hectares'],
        default: 'acres'
    },
    irrigatedArea: {
        type: Number
    },
    rainfedArea: {
        type: Number
    },
    waterSource: [{
        type: String
    }],
    irrigationMethod: [{
        type: String
    }],
    soilType: {
        type: String
    },
    soilTestingDone: {
        type: Boolean,
        default: false
    },
    lastSoilTestDate: {
        type: Date
    },
    soilTestReport: {
        type: String
    },
    crops: [cropSchema]
}, { _id: true });

const kycDetailsSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    identity: {
        fullName: {
            type: String
        },
        gender: {
            type: String,
            enum: ['Male', 'Female', 'Other']
        }
    },
    contact: {
        alternateMobile: {
            type: String
        },
        whatsappNumber: {
            type: String
        },
        email: {
            type: String
        },
        preferredLanguage: {
            type: String
        },
        preferredCommunication: [{
            type: String,
            enum: ['SMS', 'WhatsApp', 'Email', 'Call']
        }]
    },
    address: {
        state: {
            type: String
        },
        district: {
            type: String
        },
        taluk: {
            type: String
        },
        village: {
            type: String
        },
        fullAddress: {
            type: String
        },
        pinCode: {
            type: String
        },
        homeGeoLocation: {
            lat: {
                type: Number
            },
            lng: {
                type: Number
            }
        }
    },
    farmPlots: [farmPlotSchema],
    status: {
        type: String,
        enum: ['pending', 'submitted', 'verified', 'rejected'],
        default: 'pending'
    },
    submittedAt: {
        type: Date
    },
    verifiedAt: {
        type: Date
    },
    verifiedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    rejectionReason: {
        type: String
    }
}, {
    timestamps: true
});

// Generate unique plotId before saving
kycDetailsSchema.pre('save', function(next) {
    if (this.farmPlots && this.farmPlots.length > 0) {
        this.farmPlots.forEach((plot, index) => {
            if (!plot.plotId) {
                plot.plotId = `PLOT-${String(index + 1).padStart(3, '0')}`;
            }
        });
    }
    next();
});

// Export using Proxy to defer database connection
module.exports = (() => {
    let model = null;

    const getModel = () => {
        if (!model) {
            model = getMainDB().model('KYCDetails', kycDetailsSchema);
        }
        return model;
    };

    return new Proxy(function() {}, {
        get: function(target, prop) {
            return getModel()[prop];
        },
        apply: function(target, thisArg, args) {
            const Model = getModel();
            return Model.apply(thisArg, args);
        },
        construct: function(target, args) {
            const Model = getModel();
            return new Model(...args);
        }
    });
})();

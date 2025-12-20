const mongoose = require('mongoose');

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
    areaUnderCrop: {
        type: Number
    },
    sowingDate: {
        type: Date
    },
    harvestWindow: {
        type: String
    },
    farmingPractice: {
        type: String,
        enum: ['Organic', 'Conventional', 'Integrated']
    },
    majorProblems: [{
        type: String
    }]
}, { _id: false });

const farmPlotSchema = new mongoose.Schema({
    plotId: {
        type: String
    },
    ownershipType: {
        type: String,
        enum: ['Owner', 'Tenant', 'Lease', 'Sharecropper']
    },
    landDocumentRef: {
        type: String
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
        },
        dateOfBirth: {
            type: Date
        },
        ageGroup: {
            type: String
        }
    },
    contact: {
        mobileNumber: {
            type: String
        },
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
        gramPanchayat: {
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

module.exports = mongoose.model('KYCDetails', kycDetailsSchema);

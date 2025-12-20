const mongoose = require('mongoose');

const masterValueSchema = new mongoose.Schema({
    code: {
        type: String,
        required: true
    },
    name: {
        type: String,
        required: true
    },
    description: {
        type: String
    },
    category: {
        type: String
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, { _id: true });

const masterDataSchema = new mongoose.Schema({
    type: {
        type: String,
        required: true,
        unique: true,
        enum: ['state', 'soilType', 'cropOption', 'waterSource', 'irrigationMethod', 'farmingPractice', 'problem', 'language', 'season']
    },
    values: [masterValueSchema],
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

module.exports = mongoose.model('MasterData', masterDataSchema);

const mongoose = require('mongoose');
const { getMainDB } = require('../database/multiConnection');

const masterDataSchema = new mongoose.Schema({
    type: {
        type: String,
        required: true,
        enum: ['state', 'soil_type', 'water_source', 'irrigation_method', 'farming_practice', 'season', 'problem', 'language', 'ownership_type', 'communication_channel', 'gender', 'crop_category']
    },
    name: {
        type: String,
        required: true
    },
    description: {
        type: String
    },
    metadata: {
        type: mongoose.Schema.Types.Mixed
    },
    order: {
        type: Number,
        default: 0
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

// Index for efficient queries by type
masterDataSchema.index({ type: 1, order: 1 });

// Export using Proxy to defer database connection
module.exports = (() => {
    let model = null;

    const getModel = () => {
        if (!model) {
            model = getMainDB().model('MasterData', masterDataSchema);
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

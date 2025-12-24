const mongoose = require('mongoose');
const { getSensorDB } = require('../database/multiConnection');

const deviceDataSchema = new mongoose.Schema({
    deviceId: {
        type: String,
        required: true,
        index: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    sensorData: {
        soilMoisture: {
            type: Number
        },
        soilTemperature: {
            type: Number
        },
        soilPH: {
            type: Number
        },
        soilNPK: {
            nitrogen: {
                type: Number
            },
            phosphorus: {
                type: Number
            },
            potassium: {
                type: Number
            }
        },
        ambientTemperature: {
            type: Number
        },
        humidity: {
            type: Number
        },
        rainfall: {
            type: Number
        },
        lightIntensity: {
            type: Number
        }
    },
    timestamp: {
        type: Date,
        default: Date.now,
        index: true
    },
    mqttTopic: {
        type: String
    },
    // TTL field for automatic deletion after 90 days (3 months)
    createdAt: {
        type: Date,
        default: Date.now,
        expires: 7776000  // 90 days in seconds (90 * 24 * 60 * 60)
    }
}, {
    timestamps: true
});

// Compound index for efficient queries
deviceDataSchema.index({ deviceId: 1, timestamp: -1 });
deviceDataSchema.index({ userId: 1, timestamp: -1 });

// Export using Proxy to defer database connection
module.exports = (() => {
    let model = null;

    const getModel = () => {
        if (!model) {
            model = getSensorDB().model('DeviceData', deviceDataSchema);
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

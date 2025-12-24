const mongoose = require('mongoose');
const { getSensorDB } = require('../database/multiConnection');

const sensorDataSchema = new mongoose.Schema({
    device_name: { type: String, required: true, index: true },
    temperature: { type: Number, default: null },
    humidity: { type: Number, default: null },
    soil_moisture: { type: Number, default: null },
    light_intensity: { type: Number, default: null },
    timestamp: { type: Date, default: Date.now, index: true },
    // TTL field for automatic deletion after 90 days (3 months)
    createdAt: {
        type: Date,
        default: Date.now,
        expires: 7776000  // 90 days in seconds (90 * 24 * 60 * 60)
    }
}, { timestamps: true });

sensorDataSchema.index({ device_name: 1, timestamp: -1 });

// Export using Proxy to defer database connection
module.exports = (() => {
    let model = null;

    const getModel = () => {
        if (!model) {
            model = getSensorDB().model('SensorData', sensorDataSchema);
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

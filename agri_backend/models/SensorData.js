const mongoose = require('mongoose');

const sensorDataSchema = new mongoose.Schema({
    device_name: { type: String, required: true, index: true },
    temperature: { type: Number, default: null },
    humidity: { type: Number, default: null },
    soil_moisture: { type: Number, default: null },
    light_intensity: { type: Number, default: null },
    timestamp: { type: Date, default: Date.now, index: true }
}, { timestamps: true });

sensorDataSchema.index({ device_name: 1, timestamp: -1 });

module.exports = mongoose.model('SensorData', sensorDataSchema);

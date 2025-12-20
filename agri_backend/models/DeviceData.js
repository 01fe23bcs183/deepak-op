const mongoose = require('mongoose');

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
    }
}, {
    timestamps: true
});

// Compound index for efficient queries
deviceDataSchema.index({ deviceId: 1, timestamp: -1 });
deviceDataSchema.index({ userId: 1, timestamp: -1 });

module.exports = mongoose.model('DeviceData', deviceDataSchema);

const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    deviceId: {
        type: String
    },
    alertType: {
        type: String,
        enum: ['sensor', 'subscription', 'device', 'crop', 'system'],
        required: true
    },
    severity: {
        type: String,
        enum: ['info', 'warning', 'critical'],
        default: 'info'
    },
    title: {
        type: String,
        required: true
    },
    message: {
        type: String,
        required: true
    },
    sensorData: {
        parameter: {
            type: String
        },
        value: {
            type: Number
        },
        threshold: {
            type: Number
        },
        condition: {
            type: String,
            enum: ['below', 'above']
        }
    },
    isRead: {
        type: Boolean,
        default: false
    },
    readAt: {
        type: Date
    }
}, {
    timestamps: true
});

// Index for efficient queries
alertSchema.index({ userId: 1, createdAt: -1 });
alertSchema.index({ userId: 1, isRead: 1 });

module.exports = mongoose.model('Alert', alertSchema);

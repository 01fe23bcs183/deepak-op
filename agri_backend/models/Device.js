const mongoose = require('mongoose');

const deviceSchema = new mongoose.Schema({
    device_name: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    device_type: {
        type: String,
        default: 'ESP32'
    },
    location: {
        type: String,
        default: ''
    },
    status: {
        type: String,
        enum: ['online', 'offline', 'error'],
        default: 'offline'
    },
    last_seen: {
        type: Date,
        default: Date.now
    },
    created_at: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Device', deviceSchema);

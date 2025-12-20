const mongoose = require('mongoose');

const commandSchema = new mongoose.Schema({
    device_name: {
        type: String,
        required: true,
        index: true
    },
    command: {
        type: String,
        required: true
    },
    state: {
        type: String,
        required: true
    },
    timestamp: {
        type: Date,
        default: Date.now,
        index: true
    }
}, {
    timestamps: true
});

commandSchema.index({ device_name: 1, timestamp: -1 });

module.exports = mongoose.model('Command', commandSchema);

const mongoose = require('mongoose');
const { getMainDB } = require('../database/multiConnection');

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

// Export using Proxy to defer database connection
module.exports = (() => {
    let model = null;

    const getModel = () => {
        if (!model) {
            model = getMainDB().model('Device', deviceSchema);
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

const mongoose = require('mongoose');
const { getMainDB } = require('../database/multiConnection');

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

// Export using Proxy to defer database connection
module.exports = (() => {
    let model = null;

    const getModel = () => {
        if (!model) {
            model = getMainDB().model('Command', commandSchema);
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

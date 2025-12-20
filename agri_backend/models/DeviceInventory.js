const mongoose = require('mongoose');

const deviceInventorySchema = new mongoose.Schema({
    device_id: {
        type: String,
        required: [true, 'Device ID is required'],
        unique: true,
        trim: true
    },
    device_name: {
        type: String,
        required: [true, 'Device name is required'],
        trim: true
    },
    device_type: {
        type: String,
        required: [true, 'Device type is required'],
        enum: ['ESP32', 'Arduino', 'Raspberry Pi', 'Sensor Module', 'Other'],
        default: 'ESP32'
    },
    description: {
        type: String,
        trim: true,
        default: ''
    },
    isActive: {
        type: Boolean,
        default: true
    },
    qr_code: {
        type: String,
        default: ''
    },
    qr_code_url: {
        type: String,
        default: ''
    },
    is_claimed: {
        type: Boolean,
        default: false
    },
    claimed_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    claimed_at: {
        type: Date,
        default: null
    },
    farmer_info: {
        farm_name: {
            type: String,
            default: ''
        },
        farm_location: {
            type: String,
            default: ''
        },
        crop_type: {
            type: String,
            default: ''
        },
        additional_notes: {
            type: String,
            default: ''
        }
    },
    created_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('DeviceInventory', deviceInventorySchema);

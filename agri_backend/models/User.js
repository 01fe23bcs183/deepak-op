const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { getMainDB } = require('../database/multiConnection');

const userSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: [true, 'Full name is required'],
        trim: true,
        minlength: [3, 'Full name must be at least 3 characters']
    },
    email: {
        type: String,
        lowercase: true,
        trim: true,
        match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
    },
    mobileNumber: {
        type: String,
        required: [true, 'Mobile number is required'],
        unique: true,
        trim: true,
        match: [/^[0-9]{10,15}$/, 'Please enter a valid mobile number']
    },
    phoneNumber: {
        type: String,
        trim: true,
        match: [/^[0-9]{10,15}$/, 'Please enter a valid phone number']
    },
    place: {
        type: String,
        trim: true
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [6, 'Password must be at least 6 characters'],
        select: false
    },
    role: {
        type: String,
        enum: ['farmer', 'admin'],
        default: 'farmer'
    },
    farmerId: {
        type: String,
        unique: true,
        sparse: true
    },
    kycStatus: {
        type: String,
        enum: ['pending', 'submitted', 'verified', 'rejected'],
        default: 'pending'
    },
    kycDetailsId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'KYCDetails'
    },
    subscriptionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Subscription'
    },
    isActive: {
        type: Boolean,
        default: true
    },
    lastLogin: {
        type: Date
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Pre-save hook for farmerId generation and password hashing
userSchema.pre('save', async function() {
    // Generate unique farmerId for new farmers
    if (this.isNew && this.role === 'farmer' && !this.farmerId) {
        const User = getMainDB().model('User');
        const count = await User.countDocuments({ role: 'farmer' });
        this.farmerId = `FRM-${String(count + 1).padStart(6, '0')}`;
    }

    // Hash password if modified
    if (this.isModified('password')) {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
    }
});

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

// Export a getter function that creates/returns the model
// This ensures getMainDB() is only called after database connection is established
module.exports = (() => {
    let model = null;

    const getModel = () => {
        if (!model) {
            model = getMainDB().model('User', userSchema);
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

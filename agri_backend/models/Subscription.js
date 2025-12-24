const mongoose = require('mongoose');
const { getMainDB } = require('../database/multiConnection');

const paymentHistorySchema = new mongoose.Schema({
    amount: {
        type: Number,
        required: true
    },
    paymentDate: {
        type: Date,
        default: Date.now
    },
    paymentMethod: {
        type: String
    },
    transactionId: {
        type: String
    },
    status: {
        type: String,
        enum: ['success', 'failed', 'pending'],
        default: 'pending'
    }
}, { _id: true });

const subscriptionSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    planType: {
        type: String,
        enum: ['Basic', 'Standard', 'Premium'],
        required: true
    },
    planDetails: {
        name: {
            type: String
        },
        maxDevices: {
            type: Number,
            default: 1
        },
        features: [{
            type: String
        }],
        pricePerMonth: {
            type: Number
        }
    },
    startDate: {
        type: Date,
        required: true
    },
    endDate: {
        type: Date,
        required: true
    },
    status: {
        type: String,
        enum: ['Active', 'Expired', 'Suspended'],
        default: 'Active'
    },
    autoRenew: {
        type: Boolean,
        default: false
    },
    paymentHistory: [paymentHistorySchema],
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, {
    timestamps: true
});

// Static method to get plan details
subscriptionSchema.statics.getPlanDetails = function(planType) {
    const plans = {
        'Basic': {
            name: 'Basic Plan',
            maxDevices: 1,
            features: ['Real-time data', '30-day history', 'Email/SMS alerts'],
            pricePerMonth: 199
        },
        'Standard': {
            name: 'Standard Plan',
            maxDevices: 3,
            features: ['Real-time data', '1-year history', 'Expert recommendations', 'Priority support'],
            pricePerMonth: 399
        },
        'Premium': {
            name: 'Premium Plan',
            maxDevices: 999,
            features: ['Real-time data', 'Unlimited history', 'AI-powered insights', 'Agronomist consultation', 'Dedicated support'],
            pricePerMonth: 699
        }
    };
    return plans[planType] || plans['Basic'];
};

// Check if subscription is active
subscriptionSchema.methods.isSubscriptionActive = function() {
    return this.status === 'Active' && new Date() <= this.endDate;
};

// Export using Proxy to defer database connection
module.exports = (() => {
    let model = null;

    const getModel = () => {
        if (!model) {
            model = getMainDB().model('Subscription', subscriptionSchema);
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

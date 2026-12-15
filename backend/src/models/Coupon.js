const mongoose = require("mongoose");

const couponUsageSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    usageCount: {
        type: Number,
        default: 0,
        min: 0
    },
    lastUsedAt: {
        type: Date
    }
}, {
    _id: false
});

const couponSchema = new mongoose.Schema({
    code: {
        type: String,
        required: true,
        unique: true,
        uppercase: true,
        trim: true
    },
    discountType: {
        type: String,
        enum: ["percentage", "fixed"],
        required: true
    },
    discountValue: {
        type: Number,
        required: true,
        min: 0
    },
    maxDiscountAmount: {
        type: Number,
        min: 0
    },
    minOrderAmount: {
        type: Number,
        default: 0,
        min: 0
    },
    usageLimit: {
        type: Number,
        min: 1
    },
    usageCount: {
        type: Number,
        default: 0,
        min: 0
    },
    usageLimitPerUser: {
        type: Number,
        default: 1,
        min: 1
    },
    usedBy: {
        type: [couponUsageSchema],
        default: []
    },
    applicableBrands: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Brand"
    }],
    startDate: {
        type: Date,
        required: true
    },
    expiryDate: {
        type: Date,
        required: true
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model("Coupon", couponSchema);
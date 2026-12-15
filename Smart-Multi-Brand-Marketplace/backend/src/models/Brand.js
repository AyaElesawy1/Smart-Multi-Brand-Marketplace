const mongoose = require("mongoose");

const branchSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    address: {
        type: String,
        required: true
    },
    city: {
        type: String,
        required: true
    },
    phone: {
        type: String
    },
    isActive: {
        type: Boolean,
        default: true
    }
});

const brandSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    slug: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    logo: {
        type: String
    },
    description: {
        type: String
    },
    email: {
        type: String,
        lowercase: true,
        trim: true
    },
    phone: {
        type: String
    },
    commissionRate: {
        type: Number,
        required: true,
        min: 0,
        max: 100,
        default: 10
    },
    branches: [branchSchema],
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model("Brand", brandSchema);
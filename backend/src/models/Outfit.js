const mongoose = require("mongoose");

const outfitItemSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        required: true
    },
    selectedSize: String,
    selectedColor: String,
    price: {
        type: Number,
        required: true,
        min: 0
    }
});

const outfitSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    items: [outfitItemSchema],
    previewImage: {
        type: String
    },
    totalPrice: {
        type: Number,
        required: true,
        min: 0,
        default: 0
    }
}, {
    timestamps: true
});

module.exports = mongoose.model("Outfit", outfitSchema);
const mongoose = require("mongoose");

const imageSchema = new mongoose.Schema({
    url: {
        type: String,
        required: true
    },
    publicId: {
        type: String
    },
    alt: {
        type: String
    },
    isPrimary: {
        type: Boolean,
        default: false
    }
});
const variantSchema = new mongoose.Schema({
    size: {
        type: String
    },
    color: {
        type: String
    },
    sku: {
        type: String,
        trim: true
    },
    stock: {
        type: Number,
        required: true,
        min: 0,
        default: 0
    },
    reservedStock: {
        type: Number,
        min: 0,
        default: 0
    }
});

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    slug: {
        type: String,
        required: true,
        lowercase: true,
        trim: true
    },
    description: {
        type: String,
        required: true
    },
    brand: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Brand",
        required: true
    },
    category: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Category",
        required: true
    },
    gender: {
        type: String,
        enum: ["women", "men"],
        required: true
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    discountPercentage: {
        type: Number,
        min: 0,
        max: 100,
        default: 0
    },
    images: [imageSchema],
    variants: [variantSchema],
    averageRating: {
        type: Number,
        default: 0,
        min: 0,
        max: 5
    },
    ratingsCount: {
        type: Number,
        default: 0
    },
    isFeatured: {
        type: Boolean,
        default: false
    },
    status: {
        type: String,
        enum: ["draft", "active", "archived"],
        default: "draft"
    }
}, {
    timestamps: true
});

productSchema.index(
    { brand: 1, slug: 1 },
    { unique: true }
);
module.exports = mongoose.model("Product", productSchema);
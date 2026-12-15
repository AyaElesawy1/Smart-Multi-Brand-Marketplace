const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema({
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
    gender: {
        type: String,
        enum: ["women", "men"],
        required: true
    },
    parent: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Category",
        default: null
    },
    image: {
        type: String
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

// Prevent duplicate category names at the same level
categorySchema.index(
    { name: 1, parent: 1, gender: 1 },
    { unique: true }
);

// Prevent duplicate slugs at the same level
categorySchema.index(
    { slug: 1, parent: 1, gender: 1 },
    { unique: true }
);


module.exports = mongoose.model("Category", categorySchema);
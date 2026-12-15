const Brand = require("../models/Brand");

// @desc    Get all active brands
// @route   GET /api/brands
// @access  Public
const getBrands = async (req, res) => {
    try {
        const brands = await Brand.find({ isActive: true })
            .select("-__v")
            .sort({ name: 1 });

        res.status(200).json({
            success: true,
            count: brands.length,
            brands
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch brands.",
            error: error.message
        });
    }
};

// @desc    Get single brand by ID
// @route   GET /api/brands/:id
// @access  Public
const getBrandById = async (req, res) => {
    try {
        const brand = await Brand.findOne({
            _id: req.params.id,
            isActive: true
        }).select("-__v");

        if (!brand) {
            return res.status(404).json({
                success: false,
                message: "Brand not found."
            });
        }

        res.status(200).json({
            success: true,
            brand
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch brand.",
            error: error.message
        });
    }
};

module.exports = {
    getBrands,
    getBrandById
};
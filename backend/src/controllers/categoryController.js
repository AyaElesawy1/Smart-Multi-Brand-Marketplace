const Category = require("../models/Category");
const mongoose = require("mongoose");


// #############
// get categories

// @desc    Get all active categories
// @route   GET /api/categories
// @access  Public
const getCategories = async (req, res) => {
    try {
        const filter = { isActive: true };

        // Filter by gender (women / men)
        if (req.query.gender) {
            if (!["women", "men"].includes(req.query.gender)) {
                return res.status(400).json({
                    success: false,
                    message: "Gender must be women or men."
                });
            }

            filter.gender = req.query.gender;
        }

        // Filter by parent category
        if (req.query.parent === "null") {
            filter.parent = null;
        } else if (req.query.parent) {
            if (!mongoose.isValidObjectId(req.query.parent)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid parent category ID."
                });
            }

            filter.parent = req.query.parent;
        }

        const categories = await Category.find(filter)
            .select("-__v")
            .populate("parent", "name slug")
            .sort({ name: 1 });

        res.status(200).json({
            success: true,
            count: categories.length,
            categories
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch categories.",
            error: error.message
        });
    }
};


// #############
// get category by id

// @desc    Get single category by ID
// @route   GET /api/categories/:id
// @access  Public
const getCategoryById = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid category ID."
            });
        }

        const category = await Category.findOne({
            _id: req.params.id,
            isActive: true
        })
            .select("-__v")
            .populate("parent", "name slug");

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found."
            });
        }

        res.status(200).json({
            success: true,
            category
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch category.",
            error: error.message
        });
    }
};


// #############
// exports

module.exports = {
    getCategories,
    getCategoryById
};
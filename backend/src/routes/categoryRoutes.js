const express = require("express");
const router = express.Router();

const {
    getCategories,
    getCategoryById
} = require("../controllers/categoryController");

// get all categories
router.get("/", getCategories);

// get single category
router.get("/:id", getCategoryById);

module.exports = router;
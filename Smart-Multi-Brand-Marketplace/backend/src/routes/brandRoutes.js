const express = require("express");
const router = express.Router();

const {
    getBrands,
    getBrandById
} = require("../controllers/brandController");

// Get all active brands
router.get("/", getBrands);

// Get single brand
router.get("/:id", getBrandById);

module.exports = router;
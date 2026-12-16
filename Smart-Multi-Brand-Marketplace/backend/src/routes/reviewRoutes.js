const express = require("express");
const router = express.Router();

const {
    getProductReviews,
    addReview,
    updateReview,
    deleteReview
} = require("../controllers/reviewController");

const { protect } = require("../middleware/authMiddleware");

// Public: Get product reviews
router.get("/product/:productId", getProductReviews);

// Protected: Customer review operations
router.post("/", protect, addReview);
router.put("/:id", protect, updateReview);
router.delete("/:id", protect, deleteReview);

module.exports = router;
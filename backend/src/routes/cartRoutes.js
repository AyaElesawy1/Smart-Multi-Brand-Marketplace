const express = require("express");
const router = express.Router();

const {
    getCart,
    addToCart,
    updateCartItem,
    removeCartItem,
    clearCart
} = require("../controllers/cartController");

const { protect } = require("../middleware/authMiddleware");

// All cart routes require login
router.use(protect);

// Get user's cart
router.get("/", getCart);

// Add product to cart
router.post("/", addToCart);

// Update cart item quantity
router.put("/:itemId", updateCartItem);

// Remove item from cart
router.delete("/:itemId", removeCartItem);

// Clear entire cart
router.delete("/", clearCart);

module.exports = router;
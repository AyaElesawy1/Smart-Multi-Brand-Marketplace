const express = require("express");
const router = express.Router();

const {
    createOrder,
    getMyOrders,
    getOrderById,
    cancelOrder,
    confirmOrderDelivery
} = require("../controllers/orderController");

const { protect } = require("../middleware/authMiddleware");

// All order routes require login
router.use(protect);

// Create new order
router.post("/", createOrder);

// Get user's orders
router.get("/", getMyOrders);

// Confirm order delivery
router.patch("/:id/confirm-delivery", confirmOrderDelivery);

// Cancel order
router.patch("/:id/cancel", cancelOrder);

// Get single order
router.get("/:id", getOrderById);

module.exports = router;
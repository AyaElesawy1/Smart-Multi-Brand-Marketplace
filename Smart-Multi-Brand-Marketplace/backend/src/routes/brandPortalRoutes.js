const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const {
    getDashboard,

    getBrandProducts,
    getBrandProductById,
    updateBrandProduct,

    getBrandOrders,
    getBrandOrderById,
    confirmBrandHandover
} = require("../controllers/brandPortalController");

// Protect all brand portal routes
router.use(protect);

// Allow brand admins only
router.use((req, res, next) => {
    if (req.user.role !== "brandAdmin") {
        return res.status(403).json({
            success: false,
            message: "Access denied. Brand admin account required."
        });
    }

    next();
});

// Dashboard
router.get("/dashboard", getDashboard);

// Products
router.get("/products", getBrandProducts);
router.get("/products/:id", getBrandProductById);
router.put("/products/:id", updateBrandProduct);

// Orders
router.get("/orders", getBrandOrders);
router.get("/orders/:id", getBrandOrderById);
router.patch("/orders/:id/handover", confirmBrandHandover);

module.exports = router;
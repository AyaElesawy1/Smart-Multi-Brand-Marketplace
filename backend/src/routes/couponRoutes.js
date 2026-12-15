const express = require("express");
const router = express.Router();

const {
    createCoupon,
    getMyCoupons,
    updateCoupon,
    deleteCoupon,
    validateCoupon
} = require("../controllers/couponController");

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

// middleware
// All coupon routes require login
router.use(protect);

// validate coupon
router.post("/validate", validateCoupon);

// brand admin coupon management
router.post("/", authorize("brandAdmin"), createCoupon);
router.get("/", authorize("brandAdmin"), getMyCoupons);
router.put("/:id", authorize("brandAdmin"), updateCoupon);
router.delete("/:id", authorize("brandAdmin"), deleteCoupon);

// exports
module.exports = router;
const Coupon = require("../models/Coupon");
const Brand = require("../models/Brand");
const Cart = require("../models/Cart");
const Product = require("../models/Product");


// #############
// helpers

const getOwnedBrand = async (userId) => {
  return await Brand.findOne({
    owner: userId,
    isActive: true,
  });
};


// #############
// create coupon

const createCoupon = async (req, res) => {
  try {
    const brand = await getOwnedBrand(req.user._id);

    if (!brand) {
      return res.status(404).json({
        success: false,
        message: "No active brand found for this account.",
      });
    }

    const {
      code,
      discountType,
      discountValue,
      maxDiscountAmount,
      minOrderAmount,
      usageLimit,
      usageLimitPerUser,
      startDate,
      expiryDate,
    } = req.body;

    if (
      !code ||
      !discountType ||
      discountValue === undefined ||
      !usageLimit ||
      !startDate ||
      !expiryDate
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required coupon fields.",
      });
    }

    if (!["percentage", "fixed"].includes(discountType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid discount type.",
      });
    }

    if (!Number.isFinite(Number(discountValue)) || Number(discountValue) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Discount value must be greater than zero.",
      });
    }

    if (discountType === "percentage" && Number(discountValue) > 100) {
      return res.status(400).json({
        success: false,
        message: "Percentage discount cannot exceed 100.",
      });
    }

    if (Number(usageLimit) < 1 || !Number.isInteger(Number(usageLimit))) {
      return res.status(400).json({
        success: false,
        message: "Total usage limit must be a positive whole number.",
      });
    }

    if (
      usageLimitPerUser !== undefined &&
      (Number(usageLimitPerUser) < 1 ||
        !Number.isInteger(Number(usageLimitPerUser)))
    ) {
      return res.status(400).json({
        success: false,
        message: "Per-user usage limit must be a positive whole number.",
      });
    }

    if (new Date(expiryDate) <= new Date(startDate)) {
      return res.status(400).json({
        success: false,
        message: "Expiry date must be after start date.",
      });
    }

    const existingCoupon = await Coupon.findOne({
      code: code.trim().toUpperCase(),
    });

    if (existingCoupon) {
      return res.status(400).json({
        success: false,
        message: "Coupon code already exists.",
      });
    }

    const coupon = await Coupon.create({
      code: code.trim().toUpperCase(),
      discountType,
      discountValue: Number(discountValue),
      maxDiscountAmount:
        maxDiscountAmount !== undefined && maxDiscountAmount !== ""
          ? Number(maxDiscountAmount)
          : undefined,
      minOrderAmount: Number(minOrderAmount || 0),
      usageLimit: Number(usageLimit),
      usageLimitPerUser: Number(usageLimitPerUser || 1),
      startDate,
      expiryDate,
      applicableBrands: [brand._id],
    });

    res.status(201).json({
      success: true,
      message: "Coupon created successfully.",
      coupon,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error while creating coupon.",
      error: error.message,
    });
  }
};


// #############
// get brand coupons

const getMyCoupons = async (req, res) => {
  try {
    const brand = await getOwnedBrand(req.user._id);

    if (!brand) {
      return res.status(404).json({
        success: false,
        message: "No active brand found.",
      });
    }

    const coupons = await Coupon.find({
      applicableBrands: brand._id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: coupons.length,
      coupons,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error while fetching coupons.",
      error: error.message,
    });
  }
};


// #############
// update coupon

const updateCoupon = async (req, res) => {
  try {
    const brand = await getOwnedBrand(req.user._id);

    if (!brand) {
      return res.status(404).json({
        success: false,
        message: "No active brand found.",
      });
    }

    const coupon = await Coupon.findOne({
      _id: req.params.id,
      applicableBrands: brand._id,
    });

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: "Coupon not found.",
      });
    }

    const allowedFields = [
      "code",
      "discountType",
      "discountValue",
      "maxDiscountAmount",
      "minOrderAmount",
      "usageLimit",
      "usageLimitPerUser",
      "startDate",
      "expiryDate",
      "isActive",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        coupon[field] = req.body[field];
      }
    });

    if (req.body.code !== undefined) {
      coupon.code = req.body.code.trim().toUpperCase();

      const duplicateCoupon = await Coupon.findOne({
        code: coupon.code,
        _id: { $ne: coupon._id },
      });

      if (duplicateCoupon) {
        return res.status(400).json({
          success: false,
          message: "Coupon code already exists.",
        });
      }
    }

    if (!["percentage", "fixed"].includes(coupon.discountType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid discount type.",
      });
    }

    if (
      !Number.isFinite(Number(coupon.discountValue)) ||
      coupon.discountValue <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Discount value must be greater than zero.",
      });
    }

    if (coupon.discountType === "percentage" && coupon.discountValue > 100) {
      return res.status(400).json({
        success: false,
        message: "Percentage discount cannot exceed 100.",
      });
    }

    if (
      coupon.usageLimit != null &&
      (coupon.usageLimit < 1 ||
        !Number.isInteger(coupon.usageLimit) ||
        coupon.usageLimit < coupon.usageCount)
    ) {
      return res.status(400).json({
        success: false,
        message: "Total usage limit cannot be less than current usage.",
      });
    }

    if (
      coupon.usageLimitPerUser < 1 ||
      !Number.isInteger(coupon.usageLimitPerUser)
    ) {
      return res.status(400).json({
        success: false,
        message: "Per-user usage limit must be a positive whole number.",
      });
    }

    if (coupon.expiryDate <= coupon.startDate) {
      return res.status(400).json({
        success: false,
        message: "Expiry date must be after start date.",
      });
    }

    await coupon.save();

    res.status(200).json({
      success: true,
      message: "Coupon updated successfully.",
      coupon,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error while updating coupon.",
      error: error.message,
    });
  }
};


// #############
// delete coupon

const deleteCoupon = async (req, res) => {
  try {
    const brand = await getOwnedBrand(req.user._id);

    if (!brand) {
      return res.status(404).json({
        success: false,
        message: "No active brand found.",
      });
    }

    const coupon = await Coupon.findOneAndDelete({
      _id: req.params.id,
      applicableBrands: brand._id,
    });

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: "Coupon not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Coupon deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error while deleting coupon.",
      error: error.message,
    });
  }
};


// #############
// validate coupon

const validateCoupon = async (req, res) => {
  try {
    const { code } = req.body;

    if (!code || !code.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a coupon code.",
      });
    }

    const coupon = await Coupon.findOne({
      code: code.trim().toUpperCase(),
      isActive: true,
    });

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: "Invalid coupon code.",
      });
    }

    const now = new Date();

    if (now < coupon.startDate || now > coupon.expiryDate) {
      return res.status(400).json({
        success: false,
        message: "Coupon is not currently active.",
      });
    }

    // Check total usage limit
    if (coupon.usageLimit != null && coupon.usageCount >= coupon.usageLimit) {
      return res.status(400).json({
        success: false,
        message: "Coupon usage limit has been reached.",
      });
    }

    // Check usage limit for the logged-in customer
    const userUsage = coupon.usedBy.find(
      (usage) => usage.user.toString() === req.user._id.toString(),
    );

    if (userUsage && userUsage.usageCount >= coupon.usageLimitPerUser) {
      return res.status(400).json({
        success: false,
        message: "You have reached the usage limit for this coupon.",
      });
    }

    const cart = await Cart.findOne({
      user: req.user._id,
    });

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Your cart is empty.",
      });
    }

    let eligibleSubtotal = 0;

    const applicableBrandIds = coupon.applicableBrands.map((brandId) =>
      brandId.toString(),
    );

    for (const item of cart.items) {
      const product = await Product.findOne({
        _id: item.product,
        status: "active",
      });

      if (!product) {
        continue;
      }

      const isApplicable =
        applicableBrandIds.length === 0 ||
        applicableBrandIds.includes(product.brand.toString());

      if (!isApplicable) {
        continue;
      }

      const currentPrice = Number(
        (product.price * (1 - product.discountPercentage / 100)).toFixed(2),
      );

      const itemSubtotal = Number((currentPrice * item.quantity).toFixed(2));

      eligibleSubtotal += itemSubtotal;
    }

    eligibleSubtotal = Number(eligibleSubtotal.toFixed(2));

    if (eligibleSubtotal <= 0) {
      return res.status(400).json({
        success: false,
        message: "Coupon is not applicable to your cart.",
      });
    }

    if (eligibleSubtotal < coupon.minOrderAmount) {
      return res.status(400).json({
        success: false,
        message: `Minimum eligible order amount is EGP ${coupon.minOrderAmount}.`,
      });
    }

    let discount = 0;

    if (coupon.discountType === "percentage") {
      discount = eligibleSubtotal * (coupon.discountValue / 100);

      if (coupon.maxDiscountAmount != null) {
        discount = Math.min(discount, coupon.maxDiscountAmount);
      }
    } else {
      discount = coupon.discountValue;
    }

    discount = Math.min(discount, eligibleSubtotal);
    discount = Number(discount.toFixed(2));

    if (discount <= 0) {
      return res.status(400).json({
        success: false,
        message: "This coupon does not provide a valid discount.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Coupon applied successfully.",
      couponCode: coupon.code,
      eligibleSubtotal,
      discount,
      finalEligibleSubtotal: Number((eligibleSubtotal - discount).toFixed(2)),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error while validating coupon.",
      error: error.message,
    });
  }
};


// #############
// exports

module.exports = {
  createCoupon,
  getMyCoupons,
  updateCoupon,
  deleteCoupon,
  validateCoupon,
};
const Order = require("../models/Order");
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const Coupon = require("../models/Coupon");
const crypto = require("crypto");
const mongoose = require("mongoose");
const { isValidEgyptianPhone } = require("../utils/validation");



const roundMoney = (value) => {
    return Number(Number(value || 0).toFixed(2));
};

const createHttpError = (message, statusCode = 400) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

const isCouponDateValid = (coupon, now = new Date()) => {
    if (coupon.startDate && now < coupon.startDate) {
        return false;
    }

    if (coupon.expiryDate && now > coupon.expiryDate) {
        return false;
    }

    return true;
};


const validateInventory = (variant, quantity, productName) => {
    if (
        !Number.isInteger(quantity) ||
        quantity <= 0
    ) {
        throw createHttpError(
            `Invalid quantity for ${productName}.`,
            409
        );
    }

    const stock = Number(variant.stock);
    const reservedStock = Number(variant.reservedStock);

    if (
        !Number.isFinite(stock) ||
        !Number.isFinite(reservedStock) ||
        stock < 0 ||
        reservedStock < 0
    ) {
        throw createHttpError(
            `Invalid inventory data for ${productName}. Please contact support.`,
            409
        );
    }

    return {
        stock,
        reservedStock
    };
};



const reserveCouponUsage = async (couponId, userId, session) => {
    const now = new Date();

    const coupon = await Coupon.findById(couponId).session(session);

    if (!coupon || !coupon.isActive) {
        throw createHttpError("Invalid or inactive coupon.");
    }

    if (!isCouponDateValid(coupon, now)) {
        throw createHttpError("This coupon is not currently valid.");
    }

    const perUserLimit = coupon.usageLimitPerUser ?? 1;

    if (
        coupon.usageLimit != null &&
        coupon.usageCount >= coupon.usageLimit
    ) {
        throw createHttpError(
            "This coupon has reached its total usage limit."
        );
    }

    const userUsage = coupon.usedBy.find(
        (usage) => usage.user.toString() === userId.toString()
    );

    if (userUsage && userUsage.usageCount >= perUserLimit) {
        throw createHttpError(
            "You have reached the usage limit for this coupon."
        );
    }

    const baseFilter = {
        _id: couponId,
        isActive: true,
        $or: [
            { startDate: { $exists: false } },
            { startDate: null },
            { startDate: { $lte: now } }
        ],
        $and: [
            {
                $or: [
                    { expiryDate: { $exists: false } },
                    { expiryDate: null },
                    { expiryDate: { $gte: now } }
                ]
            }
        ]
    };

    if (coupon.usageLimit != null) {
        baseFilter.usageCount = {
            $lt: coupon.usageLimit
        };
    }

    let updatedCoupon = null;

    if (userUsage) {
        updatedCoupon = await Coupon.findOneAndUpdate(
            {
                ...baseFilter,
                usedBy: {
                    $elemMatch: {
                        user: userId,
                        usageCount: { $lt: perUserLimit }
                    }
                }
            },
            {
                $inc: {
                    usageCount: 1,
                    "usedBy.$.usageCount": 1
                },
                $set: {
                    "usedBy.$.lastUsedAt": now
                }
            },
            {
                new: true,
                session
            }
        );
    } else {
        updatedCoupon = await Coupon.findOneAndUpdate(
            {
                ...baseFilter,
                usedBy: {
                    $not: {
                        $elemMatch: { user: userId }
                    }
                }
            },
            {
                $inc: { usageCount: 1 },
                $push: {
                    usedBy: {
                        user: userId,
                        usageCount: 1,
                        lastUsedAt: now
                    }
                }
            },
            {
                new: true,
                session
            }
        );
    }

    if (!updatedCoupon) {
        throw createHttpError(
            "This coupon is no longer available. Please try again."
        );
    }

    return updatedCoupon;
};

const releaseCouponUsage = async (couponId, userId, session) => {
    if (!couponId || !userId) return;

    const coupon = await Coupon.findOneAndUpdate(
        {
            _id: couponId,
            usageCount: { $gt: 0 },
            usedBy: {
                $elemMatch: {
                    user: userId,
                    usageCount: { $gt: 0 }
                }
            }
        },
        {
            $inc: {
                usageCount: -1,
                "usedBy.$.usageCount": -1
            }
        },
        {
            new: true,
            session
        }
    );

    if (!coupon) return;

    await Coupon.updateOne(
        { _id: couponId },
        {
            $pull: {
                usedBy: {
                    user: userId,
                    usageCount: { $lte: 0 }
                }
            }
        },
        { session }
    );
};



const calculateCouponDiscount = (coupon, eligibleSubtotal) => {
    let calculatedDiscount = 0;

    if (coupon.discountType === "percentage") {
        calculatedDiscount =
            eligibleSubtotal * (coupon.discountValue / 100);

        if (coupon.maxDiscountAmount != null) {
            calculatedDiscount = Math.min(
                calculatedDiscount,
                coupon.maxDiscountAmount
            );
        }
    } else {
        calculatedDiscount = coupon.discountValue;
    }

    calculatedDiscount = Math.min(
        calculatedDiscount,
        eligibleSubtotal
    );

    return roundMoney(calculatedDiscount);
};


const distributeCouponDiscount = (
    vendorOrders,
    eligibleVendorOrders,
    totalDiscount,
    eligibleSubtotal
) => {
    let remainingDiscount = roundMoney(totalDiscount);

    eligibleVendorOrders.forEach((vendorOrder, index) => {
        let vendorDiscount = 0;

        if (index === eligibleVendorOrders.length - 1) {
            vendorDiscount = remainingDiscount;
        } else {
            vendorDiscount = roundMoney(
                totalDiscount *
                (vendorOrder.subtotal / eligibleSubtotal)
            );

            vendorDiscount = Math.min(
                vendorDiscount,
                remainingDiscount,
                vendorOrder.subtotal
            );
        }

        vendorOrder.discount = roundMoney(
            Math.max(0, vendorDiscount)
        );

        remainingDiscount = roundMoney(
            remainingDiscount - vendorOrder.discount
        );
    });
};


const distributeDiscountAcrossItems = (vendorOrders) => {
    vendorOrders.forEach((vendorOrder) => {
        const items = vendorOrder.items || [];

        items.forEach((item) => {
            item.couponDiscount = 0;
            item.finalSubtotal = roundMoney(item.subtotal);
        });

        const brandDiscount = roundMoney(vendorOrder.discount || 0);

        const eligibleItems = items.filter(
            (item) => Number(item.subtotal) > 0
        );

        if (brandDiscount <= 0 || eligibleItems.length === 0) {
            return;
        }

        const brandSubtotal = roundMoney(
            eligibleItems.reduce(
                (sum, item) => sum + Number(item.subtotal || 0),
                0
            )
        );

        let remainingDiscount = brandDiscount;

        eligibleItems.forEach((item, index) => {
            let itemDiscount;

            if (index === eligibleItems.length - 1) {
                itemDiscount = remainingDiscount;
            } else {
                itemDiscount = roundMoney(
                    brandDiscount *
                    (Number(item.subtotal) / brandSubtotal)
                );

                itemDiscount = Math.min(
                    itemDiscount,
                    remainingDiscount,
                    Number(item.subtotal)
                );
            }

            item.couponDiscount = roundMoney(
                Math.max(0, itemDiscount)
            );

            item.finalSubtotal = roundMoney(
                Math.max(
                    0,
                    Number(item.subtotal) - item.couponDiscount
                )
            );

            remainingDiscount = roundMoney(
                remainingDiscount - item.couponDiscount
            );
        });
    });
};



const createOrder = async (req, res) => {
    const session = await mongoose.startSession();

    let createdOrder = null;

    try {
        const {
            shippingAddress,
            couponCode
        } = req.body;

        const requiredFields = [
            "fullName",
            "phone",
            "street",
            "city",
            "governorate"
        ];

        if (
            !shippingAddress ||
            requiredFields.some(
                (field) =>
                    typeof shippingAddress[field] !== "string" ||
                    !shippingAddress[field].trim()
            )
        ) {
            throw createHttpError(
                "Please provide a complete shipping address."
            );
        }

        if (!isValidEgyptianPhone(shippingAddress.phone)) {
            throw createHttpError(
                "Shipping phone must be a valid 11-digit Egyptian mobile number starting with 010, 011, 012 or 015."
            );
        }

        await session.withTransaction(async () => {
            createdOrder = null;

            const cart = await Cart.findOne({
                user: req.user._id
            }).session(session);

            if (!cart || cart.items.length === 0) {
                throw createHttpError("Your cart is empty.");
            }

            const vendorOrdersMap = new Map();
            let subtotal = 0;

            
            for (const cartItem of cart.items) {
                const product = await Product.findOne({
                    _id: cartItem.product,
                    status: "active"
                }).session(session);

                if (!product) {
                    throw createHttpError(
                        "One or more products are unavailable."
                    );
                }

                const variant = product.variants.id(cartItem.variantId);

                if (!variant) {
                    throw createHttpError(
                        `A selected variant of ${product.name} is unavailable.`
                    );
                }

                const quantity = Number(cartItem.quantity);

                if (
                    !Number.isInteger(quantity) ||
                    quantity <= 0
                ) {
                    throw createHttpError(
                        `Invalid quantity for ${product.name}.`
                    );
                }

                const inventory = validateInventory(
                    variant,
                    quantity,
                    product.name
                );

                const availableStock =
                    inventory.stock - inventory.reservedStock;

                if (quantity > availableStock) {
                    throw createHttpError(
                        `Not enough stock for ${product.name}.`
                    );
                }

                const currentPrice = roundMoney(
                    product.price *
                    (1 - product.discountPercentage / 100)
                );

                const itemSubtotal = roundMoney(
                    currentPrice * quantity
                );

                subtotal = roundMoney(subtotal + itemSubtotal);

                const brandId = product.brand.toString();

                if (!vendorOrdersMap.has(brandId)) {
                    vendorOrdersMap.set(brandId, {
                        brand: product.brand,
                        items: [],
                        subtotal: 0,
                        discount: 0
                    });
                }

                const vendorOrder = vendorOrdersMap.get(brandId);

                vendorOrder.items.push({
                    product: product._id,
                    productName: product.name,
                    productImage:
                        product.images.find((image) => image.isPrimary)?.url ||
                        product.images[0]?.url ||
                        "",
                    brand: product.brand,
                    variantId: variant._id,
                    size: variant.size || "",
                    color: variant.color || "",
                    price: currentPrice,
                    quantity,
                    subtotal: itemSubtotal,
                    couponDiscount: 0,
                    finalSubtotal: itemSubtotal
                });

                vendorOrder.subtotal = roundMoney(
                    vendorOrder.subtotal + itemSubtotal
                );
            }

            const vendorOrders = Array.from(
                vendorOrdersMap.values()
            );

            const shippingFee = 0;
            let discount = 0;
            let appliedCoupon = null;

            
            if (
                typeof couponCode === "string" &&
                couponCode.trim()
            ) {
                const normalizedCode = couponCode
                    .trim()
                    .toUpperCase();

                const coupon = await Coupon.findOne({
                    code: normalizedCode,
                    isActive: true
                }).session(session);

                if (!coupon) {
                    throw createHttpError(
                        "Invalid or inactive coupon."
                    );
                }

                const now = new Date();

                if (!isCouponDateValid(coupon, now)) {
                    throw createHttpError(
                        "This coupon is not currently valid."
                    );
                }

                if (
                    coupon.usageLimit != null &&
                    coupon.usageCount >= coupon.usageLimit
                ) {
                    throw createHttpError(
                        "This coupon has reached its total usage limit."
                    );
                }

                const userUsage = coupon.usedBy.find(
                    (usage) =>
                        usage.user.toString() ===
                        req.user._id.toString()
                );

                if (
                    userUsage &&
                    userUsage.usageCount >=
                    (coupon.usageLimitPerUser ?? 1)
                ) {
                    throw createHttpError(
                        "You have reached the usage limit for this coupon."
                    );
                }

                const applicableBrandIds =
                    (coupon.applicableBrands || []).map(
                        (brand) => brand.toString()
                    );

                const eligibleVendorOrders =
                    applicableBrandIds.length === 0
                        ? vendorOrders
                        : vendorOrders.filter(
                            (vendorOrder) =>
                                applicableBrandIds.includes(
                                    vendorOrder.brand.toString()
                                )
                        );

                if (eligibleVendorOrders.length === 0) {
                    throw createHttpError(
                        "This coupon is not applicable to the products in your cart."
                    );
                }

                const eligibleSubtotal = roundMoney(
                    eligibleVendorOrders.reduce(
                        (sum, vendorOrder) =>
                            sum + vendorOrder.subtotal,
                        0
                    )
                );

                if (eligibleSubtotal < coupon.minOrderAmount) {
                    throw createHttpError(
                        `The minimum order amount for this coupon is EGP ${coupon.minOrderAmount}.`
                    );
                }

                discount = calculateCouponDiscount(
                    coupon,
                    eligibleSubtotal
                );

                if (discount <= 0) {
                    throw createHttpError(
                        "This coupon does not provide a valid discount."
                    );
                }

                await reserveCouponUsage(
                    coupon._id,
                    req.user._id,
                    session
                );

                appliedCoupon = coupon._id;

                distributeCouponDiscount(
                    vendorOrders,
                    eligibleVendorOrders,
                    discount,
                    eligibleSubtotal
                );

                distributeDiscountAcrossItems(vendorOrders);
            }

            const totalAmount = roundMoney(
                subtotal + shippingFee - discount
            );

            
            for (const cartItem of cart.items) {
                const product = await Product.findOne({
                    _id: cartItem.product,
                    status: "active"
                }).session(session);

                if (!product) {
                    throw createHttpError(
                        "A product became unavailable during checkout.",
                        409
                    );
                }

                const variant = product.variants.id(cartItem.variantId);

                if (!variant) {
                    throw createHttpError(
                        "A selected product variant became unavailable.",
                        409
                    );
                }

                const quantity = Number(cartItem.quantity);

                const inventory = validateInventory(
                    variant,
                    quantity,
                    product.name
                );

                const availableStock =
                    inventory.stock - inventory.reservedStock;

                if (quantity > availableStock) {
                    throw createHttpError(
                        `Not enough stock for ${product.name}.`,
                        409
                    );
                }

                variant.reservedStock =
                    inventory.reservedStock + quantity;

                await product.save({ session });
            }

            const orderNumber =
                `MIX-${Date.now()}-${crypto
                    .randomBytes(3)
                    .toString("hex")
                    .toUpperCase()}`;

            const orders = await Order.create(
                [{
                    orderNumber,
                    user: req.user._id,
                    vendorOrders,
                    shippingAddress: {
                        fullName: shippingAddress.fullName.trim(),
                        phone: shippingAddress.phone.trim(),
                        street: shippingAddress.street.trim(),
                        city: shippingAddress.city.trim(),
                        governorate: shippingAddress.governorate.trim(),
                        postalCode: shippingAddress.postalCode || ""
                    },
                    subtotal,
                    shippingFee,
                    discount,
                    totalAmount,
                    coupon: appliedCoupon,
                    couponUsageReleased: false,
                    paymentMethod: "cash_on_delivery",
                    paymentStatus: "pending",
                    orderStatus: "pending"
                }],
                { session }
            );

            createdOrder = orders[0];

            cart.items = [];

            await cart.save({ session });
        });

        return res.status(201).json({
            success: true,
            message: "Order placed successfully.",
            order: createdOrder
        });

    } catch (error) {
        console.error("Create order error:", error);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Failed to create order.",
            error:
                process.env.NODE_ENV === "development"
                    ? error.message
                    : undefined
        });

    } finally {
        await session.endSession();
    }
};



const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({
            user: req.user._id
        })
            .populate("vendorOrders.brand", "name slug logo")
            .populate("vendorOrders.items.product", "name slug images")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: orders.length,
            orders
        });

    } catch (error) {
        console.error("Get my orders error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch orders."
        });
    }
};



const getOrderById = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order ID."
            });
        }

        const order = await Order.findOne({
            _id: req.params.id,
            user: req.user._id
        })
            .populate("vendorOrders.brand", "name slug logo")
            .populate("vendorOrders.items.product", "name slug images");

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found."
            });
        }

        return res.status(200).json({
            success: true,
            order
        });

    } catch (error) {
        console.error("Get order details error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch order."
        });
    }
};



const confirmOrderDelivery = async (req, res) => {
    const session = await mongoose.startSession();

    let confirmedOrder = null;

    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            throw createHttpError("Invalid order ID.");
        }

        await session.withTransaction(async () => {
            confirmedOrder = null;

            const order = await Order.findOne({
                _id: req.params.id,
                user: req.user._id
            }).session(session);

            if (!order) {
                throw createHttpError("Order not found.", 404);
            }

            if (order.orderStatus === "cancelled") {
                throw createHttpError(
                    "A cancelled order cannot be confirmed as delivered."
                );
            }

            // Prevent duplicate inventory deduction.
            if (order.orderStatus === "delivered") {
                confirmedOrder = order;
                return;
            }

            if (
                !Array.isArray(order.vendorOrders) ||
                order.vendorOrders.length === 0
            ) {
                throw createHttpError(
                    "This order has no brand orders to confirm."
                );
            }

            // Ignore cancelled brands.
            const activeVendorOrders = order.vendorOrders.filter(
                (vendorOrder) => vendorOrder.status !== "cancelled"
            );

            if (
                activeVendorOrders.length === 0 ||
                !activeVendorOrders.every(
                    (vendorOrder) =>
                        vendorOrder.status === "shipped" ||
                        vendorOrder.status === "delivered"
                )
            ) {
                throw createHttpError(
                    "You can only confirm delivery after all active brands have shipped their orders."
                );
            }

            
            for (const vendorOrder of activeVendorOrders) {
                if (vendorOrder.status === "delivered") {
                    continue;
                }

                for (const item of vendorOrder.items) {
                    if (!item.product || !item.variantId) {
                        throw createHttpError(
                            `Inventory information is missing for ${item.productName || "an order item"}. Please contact support.`,
                            409
                        );
                    }

                    const product = await Product.findById(
                        item.product
                    ).session(session);

                    if (!product) {
                        throw createHttpError(
                            `Product "${item.productName}" no longer exists. Delivery confirmation cannot be completed.`,
                            409
                        );
                    }

                    const variant = product.variants.id(
                        item.variantId
                    );

                    if (!variant) {
                        throw createHttpError(
                            `The selected variant of "${item.productName}" no longer exists. Delivery confirmation cannot be completed.`,
                            409
                        );
                    }

                    const quantity = Number(item.quantity);

                    const inventory = validateInventory(
                        variant,
                        quantity,
                        item.productName
                    );

                    if (
                        inventory.stock < quantity ||
                        inventory.reservedStock < quantity
                    ) {
                        throw createHttpError(
                            `Inventory mismatch for "${item.productName}". Expected ${quantity} units in stock and reserved. Please contact support.`,
                            409
                        );
                    }

                    variant.stock =
                        inventory.stock - quantity;

                    variant.reservedStock =
                        inventory.reservedStock - quantity;

                    await product.save({ session });
                }

                vendorOrder.status = "delivered";
            }

            
            order.orderStatus = "delivered";

            await order.save({ session });

            confirmedOrder = order;
        });

        return res.status(200).json({
            success: true,
            message: "Order delivery confirmed successfully.",
            order: confirmedOrder
        });

    } catch (error) {
        console.error("Confirm order delivery error:", error);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Failed to confirm order delivery.",
            error:
                process.env.NODE_ENV === "development"
                    ? error.message
                    : undefined
        });

    } finally {
        await session.endSession();
    }
};



const cancelOrder = async (req, res) => {
    const session = await mongoose.startSession();

    let cancelledOrder = null;

    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            throw createHttpError("Invalid order ID.");
        }

        await session.withTransaction(async () => {
            cancelledOrder = null;

            const order = await Order.findOne({
                _id: req.params.id,
                user: req.user._id
            }).session(session);

            if (!order) {
                throw createHttpError("Order not found.", 404);
            }

            if (order.orderStatus === "cancelled") {
                throw createHttpError(
                    "This order has already been cancelled."
                );
            }

            if (!["pending", "confirmed"].includes(order.orderStatus)) {
                throw createHttpError(
                    "This order can no longer be cancelled."
                );
            }

            
            for (const vendorOrder of order.vendorOrders) {
                for (const item of vendorOrder.items) {
                    if (!item.product || !item.variantId) {
                        throw createHttpError(
                            `Inventory information is missing for ${item.productName || "an order item"}. Cancellation cannot be completed.`,
                            409
                        );
                    }

                    const product = await Product.findById(
                        item.product
                    ).session(session);

                    if (!product) {
                        throw createHttpError(
                            `Product "${item.productName}" no longer exists. Cancellation cannot be completed.`,
                            409
                        );
                    }

                    const variant = product.variants.id(item.variantId);

                    if (!variant) {
                        throw createHttpError(
                            `The selected variant of "${item.productName}" no longer exists. Cancellation cannot be completed.`,
                            409
                        );
                    }

                    const quantity = Number(item.quantity);

                    const inventory = validateInventory(
                        variant,
                        quantity,
                        item.productName
                    );

                    if (inventory.reservedStock < quantity) {
                        throw createHttpError(
                            `Reserved inventory mismatch for "${item.productName}". Expected ${quantity} reserved units. Please contact support.`,
                            409
                        );
                    }

                    variant.reservedStock =
                        inventory.reservedStock - quantity;

                    await product.save({ session });
                }
            }

            
            if (
                order.coupon &&
                !order.couponUsageReleased
            ) {
                await releaseCouponUsage(
                    order.coupon,
                    order.user,
                    session
                );

                order.couponUsageReleased = true;
            }

            order.orderStatus = "cancelled";

            
            for (const vendorOrder of order.vendorOrders) {
                vendorOrder.status = "cancelled";
            }

            await order.save({ session });

            cancelledOrder = order;
        });

        return res.status(200).json({
            success: true,
            message: "Order cancelled successfully.",
            order: cancelledOrder
        });

    } catch (error) {
        console.error("Cancel order error:", error);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Failed to cancel order.",
            error:
                process.env.NODE_ENV === "development"
                    ? error.message
                    : undefined
        });

    } finally {
        await session.endSession();
    }
};



module.exports = {createOrder,getMyOrders,getOrderById,cancelOrder,confirmOrderDelivery};
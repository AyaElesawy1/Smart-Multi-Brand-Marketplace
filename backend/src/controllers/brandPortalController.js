const mongoose = require("mongoose");

const Brand = require("../models/Brand");
const Product = require("../models/Product");
const Order = require("../models/Order");
const Category = require("../models/Category");

const getOwnedBrand = async (userId) => {
    return Brand.findOne({
        owner: userId,
        isActive: true
    });
};

// ==========================================
// Order Status Helpers
// ==========================================

const getActiveVendorOrders = (order) => {
    return (order.vendorOrders || []).filter(
        (vendor) => vendor.status !== "cancelled"
    );
};

const areAllActiveBrandsShipped = (order) => {
    const activeVendorOrders = getActiveVendorOrders(order);

    return (
        activeVendorOrders.length > 0 &&
        activeVendorOrders.every(
            (vendor) =>
                vendor.status === "shipped" ||
                vendor.status === "delivered"
        )
    );
};

const getBrandViewStatus = (vendorOrder, order) => {
    if (
        order.orderStatus === "cancelled" ||
        vendorOrder.status === "cancelled"
    ) {
        return "cancelled";
    }

    if (
        order.orderStatus === "delivered" ||
        vendorOrder.status === "delivered"
    ) {
        return "delivered";
    }

    if (vendorOrder.status === "shipped") {
        return areAllActiveBrandsShipped(order)
            ? "confirmed_handover"
            : "waiting_other_brands";
    }

    return "awaiting_handover";
};

// Prepare order data for the brand portal.
const formatBrandOrder = (order, brandId) => {
    const vendorOrder = order.vendorOrders.find(
        (vendor) =>
            vendor.brand.toString() === brandId.toString()
    );

    if (!vendorOrder) return null;

    const activeVendorOrders = getActiveVendorOrders(order);

    const confirmedBrandsCount = activeVendorOrders.filter(
        (vendor) =>
            vendor.status === "shipped" ||
            vendor.status === "delivered"
    ).length;

    const brandSubtotal = Number(vendorOrder.subtotal) || 0;
    const brandDiscount = Number(vendorOrder.discount) || 0;

    const brandTotal = Math.max(
        0,
        Number((brandSubtotal - brandDiscount).toFixed(2))
    );

    const items = vendorOrder.items.map((item) => {
        const originalSubtotal = Number(item.subtotal) || 0;
        const couponDiscount = Number(item.couponDiscount) || 0;

        const finalSubtotal =
            item.finalSubtotal !== undefined &&
            item.finalSubtotal !== null
                ? Number(item.finalSubtotal)
                : Math.max(
                    0,
                    Number(
                        (originalSubtotal - couponDiscount).toFixed(2)
                    )
                );

        return {
            ...item.toObject(),
            subtotal: originalSubtotal,
            couponDiscount,
            finalSubtotal
        };
    });

    return {
        _id: order._id,
        orderNumber: order.orderNumber,
        createdAt: order.createdAt,

        shippingDestination: {
            fullName: order.shippingAddress.fullName,
            phone: order.shippingAddress.phone,
            street: order.shippingAddress.street,
            city: order.shippingAddress.city,
            governorate: order.shippingAddress.governorate,
            postalCode: order.shippingAddress.postalCode
        },

        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,

        items,

        brandSubtotal,
        brandDiscount,
        brandTotal,

        brandViewStatus: getBrandViewStatus(
            vendorOrder,
            order
        ),

        confirmedBrandsCount,
        totalBrandsCount: activeVendorOrders.length,

        handoverConfirmedAt: null
    };
};

// ==========================================
// Dashboard
// ==========================================

const getDashboard = async (req, res) => {
    try {
        const brand = await getOwnedBrand(req.user._id);

        if (!brand) {
            return res.status(404).json({
                success: false,
                message: "Brand not found or inactive."
            });
        }

        const brandId = brand._id;

        const totalProducts = await Product.countDocuments({
            brand: brandId
        });

        const orders = await Order.find({
            "vendorOrders.brand": brandId
        }).sort({ createdAt: -1 });

        let totalOrders = 0;
        let awaitingHandover = 0;
        let confirmedHandover = 0;
        let deliveredOrders = 0;
        let cancelledOrders = 0;

        for (const order of orders) {
            const vendorOrder = order.vendorOrders.find(
                (vendor) =>
                    vendor.brand.toString() === brandId.toString()
            );

            if (!vendorOrder) continue;

            totalOrders++;

            if (vendorOrder.status === "cancelled") {
                cancelledOrders++;
                continue;
            }

            if (vendorOrder.status === "delivered") {
                deliveredOrders++;
                continue;
            }

            if (
                vendorOrder.status === "pending" ||
                vendorOrder.status === "processing"
            ) {
                awaitingHandover++;
            }

            if (vendorOrder.status === "shipped") {
                confirmedHandover++;
            }
        }

        const recentOrders = orders
            .slice(0, 5)
            .map((order) => formatBrandOrder(order, brandId));

        return res.status(200).json({
            success: true,

            brand: {
                _id: brand._id,
                name: brand.name,
                slug: brand.slug,
                logo: brand.logo,
                description: brand.description
            },

            stats: {
                totalProducts,
                totalOrders,
                awaitingHandover,
                confirmedHandover,
                deliveredOrders,
                cancelledOrders
            },

            recentOrders
        });

    } catch (error) {
        console.error("Brand dashboard error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to load brand dashboard.",
            error: error.message
        });
    }
};

// ==========================================
// Products
// ==========================================

const getBrandProducts = async (req, res) => {
    try {
        const brand = await getOwnedBrand(req.user._id);

        if (!brand) {
            return res.status(404).json({
                success: false,
                message: "Brand not found or inactive."
            });
        }

        const page = Math.max(
            1,
            Number.parseInt(req.query.page, 10) || 1
        );

        const limit = Math.min(
            100,
            Math.max(
                1,
                Number.parseInt(req.query.limit, 10) || 20
            )
        );

        const filter = { brand: brand._id };

        if (req.query.status) {
            const allowedStatuses = [
                "active",
                "draft",
                "archived"
            ];

            if (!allowedStatuses.includes(req.query.status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid product status."
                });
            }

            filter.status = req.query.status;
        }

        if (req.query.search?.trim()) {
            filter.name = {
                $regex: req.query.search
                    .trim()
                    .replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
                $options: "i"
            };
        }

        const totalProducts = await Product.countDocuments(filter);

        const products = await Product.find(filter)
            .populate("category", "name slug gender parent")
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit);

        return res.status(200).json({
            success: true,
            totalProducts,
            currentPage: page,
            totalPages: Math.ceil(totalProducts / limit),
            products
        });

    } catch (error) {
        console.error("Brand products error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch brand products.",
            error: error.message
        });
    }
};

const getBrandProductById = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID."
            });
        }

        const brand = await getOwnedBrand(req.user._id);

        if (!brand) {
            return res.status(404).json({
                success: false,
                message: "Brand not found or inactive."
            });
        }

        const product = await Product.findOne({
            _id: req.params.id,
            brand: brand._id
        }).populate("category", "name slug gender parent");

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found."
            });
        }

        const availableCategories = await Category.find({
            gender: product.gender,
            isActive: true
        })
            .select("name slug gender parent")
            .sort({ name: 1 });

        return res.status(200).json({
            success: true,
            product,
            availableCategories
        });

    } catch (error) {
        console.error("Brand product details error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch product.",
            error: error.message
        });
    }
};

// ==========================================
// Update Brand Product
// ==========================================

const updateBrandProduct = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID."
            });
        }

        const brand = await getOwnedBrand(req.user._id);

        if (!brand) {
            return res.status(404).json({
                success: false,
                message: "Brand not found or inactive."
            });
        }

        const product = await Product.findOne({
            _id: req.params.id,
            brand: brand._id
        });

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found."
            });
        }

        const {
            name,
            description,
            price,
            discountPercentage,
            status,
            category,
            variants
        } = req.body;

        if (
            typeof name !== "string" ||
            !name.trim() ||
            typeof description !== "string" ||
            !description.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Name and description are required."
            });
        }

        if (
            typeof price !== "number" ||
            !Number.isFinite(price) ||
            price < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid price."
            });
        }

        if (
            typeof discountPercentage !== "number" ||
            !Number.isFinite(discountPercentage) ||
            discountPercentage < 0 ||
            discountPercentage > 100
        ) {
            return res.status(400).json({
                success: false,
                message: "Discount must be between 0 and 100."
            });
        }

        if (!["active", "draft", "archived"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product status."
            });
        }

        if (!mongoose.isValidObjectId(category)) {
            return res.status(400).json({
                success: false,
                message: "Invalid category."
            });
        }

        const selectedCategory = await Category.findOne({
            _id: category,
            gender: product.gender,
            isActive: true
        });

        if (!selectedCategory) {
            return res.status(400).json({
                success: false,
                message: "Selected category is unavailable."
            });
        }

        if (!Array.isArray(variants)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product variants."
            });
        }

        // ------------------------------------------
        // Validate Existing Variants
        // ------------------------------------------

        const existingVariants = product.variants || [];

        const existingVariantIds = existingVariants.map(
            (variant) => variant._id.toString()
        );

        const submittedVariantIds = variants
            .filter((variant) => variant._id)
            .map((variant) => variant._id.toString());

        // Existing variants cannot be removed.
        const hasMissingVariants = existingVariantIds.some(
            (id) => !submittedVariantIds.includes(id)
        );

        if (hasMissingVariants) {
            return res.status(400).json({
                success: false,
                message: "Existing variants cannot be deleted."
            });
        }

        // Prevent duplicate variant IDs.
        const uniqueSubmittedIds = new Set(submittedVariantIds);

        if (uniqueSubmittedIds.size !== submittedVariantIds.length) {
            return res.status(400).json({
                success: false,
                message: "Duplicate variants are not allowed."
            });
        }

        // ------------------------------------------
        // Build Updated Variants
        // ------------------------------------------

        const updatedVariants = [];

        for (const submitted of variants) {
            if (!submitted || typeof submitted !== "object") {
                return res.status(400).json({
                    success: false,
                    message: "Invalid product variant."
                });
            }

            const stock = Number(submitted.stock);

            if (!Number.isInteger(stock) || stock < 0) {
                return res.status(400).json({
                    success: false,
                    message: "Stock must be a non-negative integer."
                });
            }

            let existingVariant = null;

            if (submitted._id) {
                if (!mongoose.isValidObjectId(submitted._id)) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid variant ID."
                    });
                }

                existingVariant = product.variants.id(submitted._id);

                if (!existingVariant) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid variant."
                    });
                }

                const reservedStock = Number(
                    existingVariant.reservedStock || 0
                );

                if (stock < reservedStock) {
                    return res.status(400).json({
                        success: false,
                        message: `Stock cannot be less than reserved stock (${reservedStock}).`
                    });
                }

                updatedVariants.push({
                    _id: existingVariant._id,
                    size: submitted.size || "",
                    color: submitted.color || "",
                    sku: existingVariant.sku,
                    stock,
                    reservedStock
                });

            } else {
                updatedVariants.push({
                    size: submitted.size || "",
                    color: submitted.color || "",
                    sku: submitted.sku || undefined,
                    stock,
                    reservedStock: 0
                });
            }
        }

        // ------------------------------------------
        // Atomic Concurrency Protection
        // ------------------------------------------

        /*
         * We must ensure that inventory values have not changed
         * since the product was originally loaded.
         *
         * If an order reserves stock while this request is being
         * processed, the conditional update will fail instead of
         * overwriting the newer reservedStock value.
         */

        const inventoryConditions = existingVariants.map(
            (variant) => ({
                variants: {
                    $elemMatch: {
                        _id: variant._id,
                        stock: variant.stock,
                        reservedStock: variant.reservedStock
                    }
                }
            })
        );

        const atomicFilter = {
            _id: product._id,
            brand: brand._id,

            // Ensure the number of variants has not changed.
            variants: {
                $size: existingVariants.length
            },

            // Ensure the product version has not changed.
            __v: product.__v ?? 0,

            ...(inventoryConditions.length > 0
                ? { $and: inventoryConditions }
                : {})
        };

        const updatedProduct = await Product.findOneAndUpdate(
            atomicFilter,
            {
                $set: {
                    name: name.trim(),
                    description: description.trim(),
                    price,
                    discountPercentage,
                    status,
                    category: selectedCategory._id,
                    variants: updatedVariants
                },
                $inc: {
                    __v: 1
                }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedProduct) {
            return res.status(409).json({
                success: false,
                message: "This product or its inventory has changed while you were editing it. Please reload the product and try again."
            });
        }

        await updatedProduct.populate(
            "category",
            "name slug gender parent"
        );

        return res.status(200).json({
            success: true,
            message: "Product updated successfully.",
            product: updatedProduct
        });

    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid product data."
            });
        }

        console.error("Update brand product error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update product.",
            error: error.message
        });
    }
};

// ==========================================
// Orders
// ==========================================

const getBrandOrders = async (req, res) => {
    try {
        const brand = await getOwnedBrand(req.user._id);

        if (!brand) {
            return res.status(404).json({
                success: false,
                message: "Brand not found or inactive."
            });
        }

        const orders = await Order.find({
            "vendorOrders.brand": brand._id
        }).sort({ createdAt: -1 });

        const formattedOrders = orders
            .map((order) => formatBrandOrder(order, brand._id))
            .filter(Boolean);

        let filteredOrders = formattedOrders;

        if (req.query.filter === "awaiting") {
            filteredOrders = formattedOrders.filter(
                (order) =>
                    order.brandViewStatus === "awaiting_handover"
            );

        } else if (req.query.filter === "confirmed") {
            filteredOrders = formattedOrders.filter(
                (order) =>
                    order.brandViewStatus === "confirmed_handover" ||
                    order.brandViewStatus === "waiting_other_brands"
            );

        } else if (req.query.filter === "delivered") {
            filteredOrders = formattedOrders.filter(
                (order) =>
                    order.brandViewStatus === "delivered"
            );

        } else if (req.query.filter === "cancelled") {
            filteredOrders = formattedOrders.filter(
                (order) =>
                    order.brandViewStatus === "cancelled"
            );

        } else if (req.query.filter) {
            return res.status(400).json({
                success: false,
                message: "Invalid order filter."
            });
        }

        const stats = {
            totalOrders: formattedOrders.length,

            awaitingHandover: formattedOrders.filter(
                (order) =>
                    order.brandViewStatus === "awaiting_handover"
            ).length,

            confirmedHandover: formattedOrders.filter(
                (order) =>
                    order.brandViewStatus === "confirmed_handover" ||
                    order.brandViewStatus === "waiting_other_brands"
            ).length,

            deliveredOrders: formattedOrders.filter(
                (order) =>
                    order.brandViewStatus === "delivered"
            ).length,

            cancelledOrders: formattedOrders.filter(
                (order) =>
                    order.brandViewStatus === "cancelled"
            ).length
        };

        return res.status(200).json({
            success: true,
            stats,
            orders: filteredOrders
        });

    } catch (error) {
        console.error("Get brand orders error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch brand orders.",
            error: error.message
        });
    }
};

const getBrandOrderById = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order ID."
            });
        }

        const brand = await getOwnedBrand(req.user._id);

        if (!brand) {
            return res.status(404).json({
                success: false,
                message: "Brand not found or inactive."
            });
        }

        const order = await Order.findOne({
            _id: req.params.id,
            "vendorOrders.brand": brand._id
        });

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found."
            });
        }

        return res.status(200).json({
            success: true,
            order: formatBrandOrder(order, brand._id)
        });

    } catch (error) {
        console.error("Get brand order details error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch order details.",
            error: error.message
        });
    }
};

// ==========================================
// Confirm Brand Handover
// ==========================================

const confirmBrandHandover = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order ID."
            });
        }

        const brand = await getOwnedBrand(req.user._id);

        if (!brand) {
            return res.status(404).json({
                success: false,
                message: "Brand not found or inactive."
            });
        }

        const order = await Order.findOne({
            _id: req.params.id,
            "vendorOrders.brand": brand._id
        });

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found."
            });
        }

        if (order.orderStatus === "cancelled") {
            return res.status(400).json({
                success: false,
                message: "Cancelled orders cannot be handed over."
            });
        }

        if (order.orderStatus === "delivered") {
            return res.status(400).json({
                success: false,
                message: "The customer has already confirmed delivery."
            });
        }

        const vendorOrder = order.vendorOrders.find(
            (vendor) =>
                vendor.brand.toString() === brand._id.toString()
        );

        if (!vendorOrder) {
            return res.status(404).json({
                success: false,
                message: "Brand order not found."
            });
        }

        if (vendorOrder.status === "cancelled") {
            return res.status(400).json({
                success: false,
                message: "This brand order has been cancelled."
            });
        }

        if (vendorOrder.status === "delivered") {
            return res.status(400).json({
                success: false,
                message: "This brand order has already been delivered."
            });
        }

        if (vendorOrder.status === "shipped") {
            return res.status(200).json({
                success: true,
                message: "Handover has already been confirmed.",
                order: formatBrandOrder(order, brand._id)
            });
        }

        vendorOrder.status = "shipped";

        const allBrandsConfirmed = areAllActiveBrandsShipped(order);

        if (allBrandsConfirmed) {
            order.orderStatus = "shipped";
        } else if (order.orderStatus === "pending") {
            order.orderStatus = "processing";
        }

        await order.save();

        return res.status(200).json({
            success: true,
            message: allBrandsConfirmed
                ? "Handover confirmed. All active brands have confirmed."
                : "Handover confirmed. Waiting for the other active brands.",
            order: formatBrandOrder(order, brand._id)
        });

    } catch (error) {
        console.error("Confirm brand handover error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to confirm handover.",
            error: error.message
        });
    }
};

// ==========================================
// Exports
// ==========================================

module.exports = {
    getDashboard,

    getBrandProducts,
    getBrandProductById,
    updateBrandProduct,

    getBrandOrders,
    getBrandOrderById,
    confirmBrandHandover
};
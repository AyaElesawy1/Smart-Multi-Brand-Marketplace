const Product = require("../models/Product");
const Category = require("../models/Category");
const Brand = require("../models/Brand");
const Order = require("../models/Order");
const mongoose = require("mongoose");

const getCategoryTreeIds = async (categoryId, gender) => {
    const categoryIds = [categoryId];
    let parentIds = [categoryId];

    while (parentIds.length > 0) {
        const children = await Category.find({
            parent: { $in: parentIds },
            gender,
            isActive: true
        }).select("_id");

        const childIds = children.map((category) => category._id);

        if (childIds.length === 0) break;

        categoryIds.push(...childIds);
        parentIds = childIds;
    }

    return categoryIds;
};

const SIZE_ORDER = [
    "XXS", "XS", "S", "M", "L", "XL",
    "XXL", "XXXL", "3XL", "4XL", "ONE SIZE", "OS"
];

const compareSizes = (a, b) => {
    const numberA = Number(a);
    const numberB = Number(b);
    const aIsNumber = Number.isFinite(numberA);
    const bIsNumber = Number.isFinite(numberB);
    if (aIsNumber && bIsNumber) return numberA - numberB;
    if (aIsNumber) return -1;
    if (bIsNumber) return 1;

    const indexA = SIZE_ORDER.indexOf(a.toUpperCase());
    const indexB = SIZE_ORDER.indexOf(b.toUpperCase());

    if (indexA !== -1 && indexB !== -1) return indexA - indexB;
    if (indexA !== -1) return -1;
    if (indexB !== -1) return 1;

    return a.localeCompare(b, undefined, {
        numeric: true,
        sensitivity: "base"
    });
};

const FINAL_PRICE_EXPR = {
    $round: [
        {
            $multiply: [
                "$price",
                {
                    $subtract: [
                        1,
                        {
                            $divide: [
                                { $ifNull: ["$discountPercentage", 0] },
                                100
                            ]
                        }
                    ]
                }
            ]
        },
        2
    ]
};

const SORT_ALIASES = {
    priceLow: "price-asc",
    priceHigh: "price-desc",
    rating: "rating-desc"
};

const SORT_OPTIONS = {
    featured: {
        isFeatured: -1,
        averageRating: -1,
        createdAt: -1
    },
    newest: {
        createdAt: -1
    },
    oldest: {
        createdAt: 1
    },
    "price-asc": {
        finalPrice: 1
    },
    "price-desc": {
        finalPrice: -1
    },
    "discount-desc": {
        discountPercentage: -1,
        finalPrice: 1
    },
    "rating-desc": {
        averageRating: -1,
        ratingsCount: -1
    },
    name: {
        name: 1
    }
};

const escapeRegex = (value) =>
    value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");


const availableVariantExpr = (extraCondition) => ({
    $gt: [
        {
            $size: {
                $filter: {
                    input: { $ifNull: ["$variants", []] },
                    as: "variant",
                    cond: {
                        $and: [
                            ...(extraCondition ? [extraCondition] : []),
                            {
                                $gt: [
                                    { $ifNull: ["$$variant.stock", 0] },
                                    { $ifNull: ["$$variant.reservedStock", 0] }
                                ]
                            }
                        ]
                    }
                }
            }
        },
        0
    ]
});

const getProducts = async (req, res) => {
    try {
        const filter = {
            status: "active"
        };

        const andConditions = [];

        // Filter by gender
        if (req.query.gender) {
            if (!["women", "men"].includes(req.query.gender)) {
                return res.status(400).json({
                    success: false,
                    message: "Gender must be women or men."
                });
            }

            filter.gender = req.query.gender;
        }

        // Filter by category
        if (req.query.category) {
            if (!mongoose.isValidObjectId(req.query.category)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid category ID."
                });
            }

            if (req.query.includeSubcategories === "true") {
                const category = await Category.findOne({
                    _id: req.query.category,
                    ...(req.query.gender && {
                        gender: req.query.gender
                    }),
                    isActive: true
                });

                if (!category) {
                    return res.status(404).json({
                        success: false,
                        message: "Category not found."
                    });
                }

                const categoryIds = await getCategoryTreeIds(
                    category._id,
                    category.gender
                );

                filter.category = { $in: categoryIds };
                filter.gender = category.gender;

            } else {
                filter.category = new mongoose.Types.ObjectId(
                    req.query.category
                );
            }
        }

        // Filter by brand
        if (req.query.brand) {
            const brandParam = String(req.query.brand).trim();

            if (mongoose.isValidObjectId(brandParam)) {
                filter.brand = new mongoose.Types.ObjectId(brandParam);
            } else {
                const brand = await Brand.findOne({
                    slug: brandParam.toLowerCase()
                }).select("_id");

                if (!brand) {
                    return res.status(200).json({
                        success: true,
                        count: 0,
                        totalProducts: 0,
                        currentPage: 1,
                        totalPages: 1,
                        availableSizes: [],
                        products: []
                    });
                }

                filter.brand = brand._id;
            }
        }

        // Search by product name
        if (req.query.search) {
            const search = req.query.search.trim();

            if (search) {
                filter.name = {
                    $regex: escapeRegex(search),
                    $options: "i"
                };
            }
        }

        // Price filters use the final price after discount.
        let minPrice;
        let maxPrice;

        if (req.query.minPrice !== undefined && req.query.minPrice !== "") {
            minPrice = Number(req.query.minPrice);

            if (!Number.isFinite(minPrice) || minPrice < 0) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid minimum price."
                });
            }
        }

        if (req.query.maxPrice !== undefined && req.query.maxPrice !== "") {
            maxPrice = Number(req.query.maxPrice);

            if (!Number.isFinite(maxPrice) || maxPrice < 0) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid maximum price."
                });
            }
        }

        if (
            minPrice !== undefined &&
            maxPrice !== undefined &&
            minPrice > maxPrice
        ) {
            return res.status(400).json({
                success: false,
                message: "Minimum price cannot exceed maximum price."
            });
        }

        if (minPrice !== undefined) {
            andConditions.push({
                $expr: {
                    $gte: [FINAL_PRICE_EXPR, minPrice]
                }
            });
        }

        if (maxPrice !== undefined) {
            andConditions.push({
                $expr: {
                    $lte: [FINAL_PRICE_EXPR, maxPrice]
                }
            });
        }

        // Filter by minimum rating
        if (req.query.rating !== undefined && req.query.rating !== "") {
            const rating = Number(req.query.rating);

            if (!Number.isFinite(rating) || rating < 0 || rating > 5) {
                return res.status(400).json({
                    success: false,
                    message: "Rating must be between 0 and 5."
                });
            }

            filter.averageRating = {
                $gte: rating
            };
        }

        const sizeLookupFilter = { ...filter };

        if (andConditions.length) {
            sizeLookupFilter.$and = andConditions;
        }

        const availableSizes = await Product.distinct(
            "variants.size",
            sizeLookupFilter
        );

        const normalizedSizes = [...new Set(
            availableSizes
                .filter((value) =>
                    value !== null &&
                    value !== undefined &&
                    String(value).trim()
                )
                .map((value) => String(value).trim())
        )].sort(compareSizes);

        // Filter by size and stock
        const requestedSize = req.query.size
            ? String(req.query.size).trim()
            : "";

        const inStockOnly = req.query.inStock === "true";

        if (requestedSize) {
            const escapedSize = escapeRegex(requestedSize);

            if (inStockOnly) {
                andConditions.push({
                    $expr: availableVariantExpr({
                        $regexMatch: {
                            input: {
                                $toString: {
                                    $ifNull: ["$$variant.size", ""]
                                }
                            },
                            regex: `^${escapedSize}$`,
                            options: "i"
                        }
                    })
                });
            } else {
                filter["variants.size"] = {
                    $regex: `^${escapedSize}$`,
                    $options: "i"
                };
            }

        } else if (inStockOnly) {
            andConditions.push({
                $expr: availableVariantExpr()
            });
        }

        if (andConditions.length) {
            filter.$and = andConditions;
        }

        // Pagination
        const page = Math.max(
            1,
            parseInt(req.query.page, 10) || 1
        );

        const limit = Math.min(
            100,
            Math.max(
                1,
                parseInt(req.query.limit, 10) || 12
            )
        );

        const skip = (page - 1) * limit;


        // ==========================================
        // BEST SELLERS
        // ==========================================

        // Calculate actual sold quantities from shipped and delivered brand orders.
        if (req.query.sort === "best-selling") {
            const [sales, matchingProducts] = await Promise.all([
                Order.aggregate([
                    {
                        $match: {
                            orderStatus: {
                                $ne: "cancelled"
                            }
                        }
                    },
                    {
                        $unwind: "$vendorOrders"
                    },
                    {
                        $match: {
                            "vendorOrders.status": {
                                $in: ["shipped", "delivered"]
                            }
                        }
                    },
                    {
                        $unwind: "$vendorOrders.items"
                    },
                    {
                        $match: {
                            "vendorOrders.items.product": {
                                $ne: null
                            }
                        }
                    },
                    {
                        $group: {
                            _id: "$vendorOrders.items.product",
                            totalSold: {
                                $sum: "$vendorOrders.items.quantity"
                            }
                        }
                    },
                    {
                        $sort: {
                            totalSold: -1
                        }
                    }
                ]),

                Product.find(filter)
                    .populate("brand", "name slug logo")
                    .populate("category", "name slug gender")
                    .lean()
            ]);

            // Map each product ID to its total sold quantity.
            const salesMap = new Map(
                sales.map((item) => [
                    item._id.toString(),
                    item.totalSold
                ])
            );

            // Keep products that have actual shipped or delivered sales only.
            const bestSellingProducts = matchingProducts
                .filter((product) =>
                    salesMap.has(product._id.toString())
                )
                .sort((a, b) => {
                    const soldDifference =
                        salesMap.get(b._id.toString()) -
                        salesMap.get(a._id.toString());

                    if (soldDifference !== 0) {
                        return soldDifference;
                    }

                    // Newer products first when sales are equal.
                    const dateDifference =
                        new Date(b.createdAt || 0) -
                        new Date(a.createdAt || 0);

                    if (dateDifference !== 0) {
                        return dateDifference;
                    }

                    return a._id.toString().localeCompare(
                        b._id.toString()
                    );
                });

            const totalProducts = bestSellingProducts.length;

            const products = bestSellingProducts.slice(
                skip,
                skip + limit
            );

            return res.status(200).json({
                success: true,
                count: products.length,
                totalProducts,
                currentPage: page,
                totalPages: Math.ceil(totalProducts / limit),
                availableSizes: normalizedSizes,
                products
            });
        }

        // STANDARD SORTING
        const requestedSort =
            SORT_ALIASES[req.query.sort] || req.query.sort;

        const sortKey = SORT_OPTIONS[requestedSort]
            ? requestedSort
            : (req.query.featured === "true" ? "featured" : "newest");

        const sort = {
            ...SORT_OPTIONS[sortKey],
            _id: 1
        };

        const sortsByFinalPrice = "finalPrice" in sort;

        const productsQuery = sortsByFinalPrice
            ? Product.aggregate([
                {
                    $match: filter
                },
                {
                    $addFields: {
                        finalPrice: FINAL_PRICE_EXPR
                    }
                },
                {
                    $sort: sort
                },
                {
                    $skip: skip
                },
                {
                    $limit: limit
                },
                {
                    $project: {
                        finalPrice: 0
                    }
                }
            ]).then((docs) =>
                Product.populate(docs, [
                    {
                        path: "brand",
                        select: "name slug logo"
                    },
                    {
                        path: "category",
                        select: "name slug gender"
                    }
                ])
            )
            : Product.find(filter)
                .populate("brand", "name slug logo")
                .populate("category", "name slug gender")
                .sort(sort)
                .skip(skip)
                .limit(limit);

        const [products, totalProducts] = await Promise.all([
            productsQuery,
            Product.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            count: products.length,
            totalProducts,
            currentPage: page,
            totalPages: Math.ceil(totalProducts / limit),
            availableSizes: normalizedSizes,
            products
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch products.",
            error: error.message
        });
    }
};


// @desc    Get single product by ID
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID."
            });
        }

        const product = await Product.findOne({
            _id: req.params.id,
            status: "active"
        })
            .populate("brand", "name slug logo description")
            .populate("category", "name slug gender");

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found."
            });
        }

        res.status(200).json({
            success: true,
            product
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch product.",
            error: error.message
        });
    }
};

const activateWomensSneakers = async (req, res) => {
    try {
        if (req.user.role !== "brandAdmin") {
            return res.status(403).json({
                success: false,
                message: "Only brand admins can activate products."
            });
        }

        const brand = await Brand.findOne({
            slug: "soleva",
            owner: req.user._id,
            isActive: true
        });

        if (!brand) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to manage Soleva products."
            });
        }

        const shoesCategory = await Category.findOne({
            name: "Shoes",
            gender: "women",
            parent: null,
            isActive: true
        });

        if (!shoesCategory) {
            return res.status(404).json({
                success: false,
                message: "Women's Shoes category not found."
            });
        }

        const sneakersCategory = await Category.findOne({
            name: "Sneakers",
            gender: "women",
            parent: shoesCategory._id,
            isActive: true
        });

        if (!sneakersCategory) {
            return res.status(404).json({
                success: false,
                message: "Women's Sneakers category not found."
            });
        }

        const filter = {
            gender: "women",
            brand: brand._id,
            category: sneakersCategory._id,
            status: "draft"
        };

        const count = await Product.countDocuments(filter);

        if (count !== 30) {
            return res.status(409).json({
                success: false,
                message: "Activation cancelled. Expected exactly 30 draft products.",
                foundProducts: count
            });
        }

        const result = await Product.updateMany(
            filter,
            {
                $set: {
                    status: "active"
                }
            }
        );

        return res.status(200).json({
            success: true,
            message: "Women's Sneakers products activated successfully.",
            activatedProducts: result.modifiedCount
        });

    } catch (error) {
        console.error("Activate Sneakers Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to activate Women's Sneakers products.",
            error: error.message
        });
    }
};


// @desc    Activate Women's Basic T-Shirts products
// @route   PATCH /api/products/activate-womens-basic-tshirts
// @access  Private - Velora Brand Admin
const activateWomensBasicTshirts = async (req, res) => {
    try {
        if (req.user.role !== "brandAdmin") {
            return res.status(403).json({
                success: false,
                message: "Only brand admins can activate products."
            });
        }

        const brand = await Brand.findOne({
            slug: "velora",
            owner: req.user._id,
            isActive: true
        });

        if (!brand) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to manage Velora products."
            });
        }

        const clothingCategory = await Category.findOne({
            name: "Clothing",
            gender: "women",
            parent: null,
            isActive: true
        });

        if (!clothingCategory) {
            return res.status(404).json({
                success: false,
                message: "Women's Clothing category not found."
            });
        }

        const tshirtsCategory = await Category.findOne({
            name: "T-Shirts",
            gender: "women",
            parent: clothingCategory._id,
            isActive: true
        });

        if (!tshirtsCategory) {
            return res.status(404).json({
                success: false,
                message: "Women's T-Shirts products category not found."
            });
        }

        const basicTshirtsCategory = await Category.findOne({
            name: "Basic T-Shirts",
            gender: "women",
            parent: tshirtsCategory._id,
            isActive: true
        });

        if (!basicTshirtsCategory) {
            return res.status(404).json({
                success: false,
                message: "Women's Basic T-Shirts category not found."
            });
        }

        const filter = {
            gender: "women",
            brand: brand._id,
            category: basicTshirtsCategory._id,
            status: "draft"
        };

        const count = await Product.countDocuments(filter);

        if (count !== 30) {
            return res.status(409).json({
                success: false,
                message: "Activation cancelled. Expected exactly 30 draft products.",
                foundProducts: count
            });
        }

        const result = await Product.updateMany(
            filter,
            {
                $set: {
                    status: "active"
                }
            }
        );

        return res.status(200).json({
            success: true,
            message: "Women's Basic T-Shirts products activated successfully.",
            activatedProducts: result.modifiedCount
        });

    } catch (error) {
        console.error("Activate Basic T-Shirts Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to activate Women's Basic T-Shirts products.",
            error: error.message
        });
    }
};


const activateWomensHandbags = async (req, res) => {
    try {
        if (req.user.role !== "brandAdmin") {
            return res.status(403).json({
                success: false,
                message: "Only brand admins can activate products."
            });
        }

        const brand = await Brand.findOne({
            slug: "bage",
            owner: req.user._id,
            isActive: true
        });

        if (!brand) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to manage Bage products."
            });
        }

        const bagsCategory = await Category.findOne({
            name: "Bags",
            gender: "women",
            parent: null,
            isActive: true
        });

        if (!bagsCategory) {
            return res.status(404).json({
                success: false,
                message: "Women's Bags category not found."
            });
        }

        const handbagsCategory = await Category.findOne({
            name: "Handbags",
            gender: "women",
            parent: bagsCategory._id,
            isActive: true
        });

        if (!handbagsCategory) {
            return res.status(404).json({
                success: false,
                message: "Women's Handbags category not found."
            });
        }

        // Match only Women's Handbags draft products
        const filter = {
            gender: "women",
            brand: brand._id,
            category: handbagsCategory._id,
            status: "draft"
        };

        const count = await Product.countDocuments(filter);

        if (count !== 30) {
            return res.status(409).json({
                success: false,
                message: "Activation cancelled. Expected exactly 30 draft products. Check the status of previously existing products.",
                foundProducts: count
            });
        }

        // Activate products
        const result = await Product.updateMany(
            filter,
            {
                $set: {
                    status: "active"
                }
            }
        );

        return res.status(200).json({
            success: true,
            message: "Women's Handbags products activated successfully.",
            activatedProducts: result.modifiedCount
        });

    } catch (error) {
        console.error("Activate Handbags Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to activate Women's Handbags products.",
            error: error.message
        });
    }
};
const activateMensFormalShoes = async (req, res) => {
    try {
        if (req.user.role !== "brandAdmin") {
            return res.status(403).json({
                success: false,
                message: "Only brand admins can activate products."
            });
        }

        // Verify Stepup ownership
        const brand = await Brand.findOne({
            slug: "stepup",
            owner: req.user._id,
            isActive: true
        });

        if (!brand) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to manage Stepup products."
            });
        }

        // Find Men's Shoes category
        const shoesCategory = await Category.findOne({
            name: "Shoes",
            gender: "men",
            parent: null,
            isActive: true
        });

        if (!shoesCategory) {
            return res.status(404).json({
                success: false,
                message: "Men's Shoes category not found."
            });
        }

        // Find Men's Formal Shoes category
        const formalShoesCategory = await Category.findOne({
            name: "Formal Shoes",
            gender: "men",
            parent: shoesCategory._id,
            isActive: true
        });

        if (!formalShoesCategory) {
            return res.status(404).json({
                success: false,
                message: "Men's Formal Shoes category not found."
            });
        }

        // Match only Men's Formal Shoes draft products
        const filter = {
            gender: "men",
            brand: brand._id,
            category: formalShoesCategory._id,
            status: "draft"
        };

        const count = await Product.countDocuments(filter);

        if (count !== 30) {
            return res.status(409).json({
                success: false,
                message: "Activation cancelled. Expected exactly 30 draft products.",
                foundProducts: count
            });
        }

        // Activate products
        const result = await Product.updateMany(
            filter,
            {
                $set: {
                    status: "active"
                }
            }
        );

        return res.status(200).json({
            success: true,
            message: "Men's Formal Shoes products activated successfully.",
            activatedProducts: result.modifiedCount
        });

    } catch (error) {
        console.error("Activate Men's Formal Shoes Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to activate Men's Formal Shoes products.",
            error: error.message
        });
    }
};


module.exports = {
    getProducts,
    getProductById,
    activateWomensSneakers,
    activateWomensBasicTshirts,
    activateWomensHandbags,
    activateMensFormalShoes
};
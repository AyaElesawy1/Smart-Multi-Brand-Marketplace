const Review = require("../models/Review");
const Product = require("../models/Product");
const Order = require("../models/Order");
const mongoose = require("mongoose");

// ============================================
// Update Product Rating Statistics
// ============================================

const updateProductRating = async (productId) => {
    const result = await Review.aggregate([
        {
            $match: {
                product: new mongoose.Types.ObjectId(productId),
                isVisible: true
            }
        },
        {
            $group: {
                _id: "$product",
                averageRating: { $avg: "$rating" },
                ratingsCount: { $sum: 1 }
            }
        }
    ]);

    if (result.length > 0) {
        await Product.findByIdAndUpdate(productId, {
            averageRating: Number(result[0].averageRating.toFixed(2)),
            ratingsCount: result[0].ratingsCount
        });
    } else {
        await Product.findByIdAndUpdate(productId, {
            averageRating: 0,
            ratingsCount: 0
        });
    }
};

// ============================================
// Check Delivered Purchase
// ============================================

// A review is verified only if the user received
// the product through a delivered order.

const hasDeliveredPurchase = async (userId, productId) => {
    const order = await Order.findOne({
        user: userId,
        $or: [
            {
                orderStatus: "delivered",
                "vendorOrders.items.product": productId
            },
            {
                vendorOrders: {
                    $elemMatch: {
                        status: "delivered",
                        "items.product": productId
                    }
                }
            }
        ]
    }).select("_id");

    return Boolean(order);
};

// ============================================
// Get Product Reviews
// ============================================

const getProductReviews = async (req, res) => {
    try {
        const { productId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID."
            });
        }

        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found."
            });
        }

        const reviews = await Review.find({
            product: productId,
            isVisible: true
        })
            .populate("user", "name")
            .sort({ createdAt: -1 });

        // Find users who received this product
        const userIds = [
            ...new Set(
                reviews
                    .filter((review) => review.user?._id)
                    .map((review) => String(review.user._id))
            )
        ];

        const deliveredOrders = userIds.length
            ? await Order.find({
                user: { $in: userIds },
                $or: [
                    {
                        orderStatus: "delivered",
                        "vendorOrders.items.product": productId
                    },
                    {
                        vendorOrders: {
                            $elemMatch: {
                                status: "delivered",
                                "items.product": productId
                            }
                        }
                    }
                ]
            }).select("user")
            : [];

        const verifiedUserIds = new Set(
            deliveredOrders.map((order) => String(order.user))
        );

        // Return the correct verification status
        const reviewsWithVerification = reviews.map((review) => {
            const reviewObject = review.toObject();

            reviewObject.verifiedPurchase = Boolean(
                review.user?._id &&
                verifiedUserIds.has(String(review.user._id))
            );

            return reviewObject;
        });

        return res.status(200).json({
            success: true,
            count: reviewsWithVerification.length,
            reviews: reviewsWithVerification
        });

    } catch (error) {
        console.error("Get product reviews error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching reviews."
        });
    }
};

// ============================================
// Add Review
// ============================================

const addReview = async (req, res) => {
    try {
        const { productId, rating, comment, images } = req.body;

        if (!productId || rating === undefined) {
            return res.status(400).json({
                success: false,
                message: "Product ID and rating are required."
            });
        }

        if (!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID."
            });
        }

        const numericRating = Number(rating);

        if (
            !Number.isInteger(numericRating) ||
            numericRating < 1 ||
            numericRating > 5
        ) {
            return res.status(400).json({
                success: false,
                message: "Rating must be an integer between 1 and 5."
            });
        }

        const product = await Product.findById(productId);

        if (!product || product.status !== "active") {
            return res.status(404).json({
                success: false,
                message: "Product not found or unavailable."
            });
        }

        const existingReview = await Review.findOne({
            user: req.user._id,
            product: productId
        });

        if (existingReview) {
            return res.status(400).json({
                success: false,
                message: "You have already reviewed this product."
            });
        }

        // Purchase is NOT required to submit a review.
        // It only determines whether the review is verified.

        const verifiedPurchase = await hasDeliveredPurchase(
            req.user._id,
            productId
        );

        const review = await Review.create({
            user: req.user._id,
            product: productId,
            rating: numericRating,
            comment,
            images,
            verifiedPurchase
        });

        await updateProductRating(productId);

        const populatedReview = await Review.findById(review._id)
            .populate("user", "name");

        return res.status(201).json({
            success: true,
            message: "Review added successfully.",
            review: populatedReview
        });

    } catch (error) {
        console.error("Add review error:", error);

        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: "You have already reviewed this product."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Server error while adding review."
        });
    }
};

// ============================================
// Update My Review
// ============================================

const updateReview = async (req, res) => {
    try {
        const { rating, comment, images } = req.body;

        const review = await Review.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!review) {
            return res.status(404).json({
                success: false,
                message: "Review not found."
            });
        }

        if (rating !== undefined) {
            const numericRating = Number(rating);

            if (
                !Number.isInteger(numericRating) ||
                numericRating < 1 ||
                numericRating > 5
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Rating must be an integer between 1 and 5."
                });
            }

            review.rating = numericRating;
        }

        if (comment !== undefined) {
            review.comment = comment;
        }

        if (images !== undefined) {
            review.images = images;
        }

        // Recheck verification status
        review.verifiedPurchase = await hasDeliveredPurchase(
            req.user._id,
            review.product
        );

        await review.save();

        await updateProductRating(review.product);

        const updatedReview = await Review.findById(review._id)
            .populate("user", "name");

        return res.status(200).json({
            success: true,
            message: "Review updated successfully.",
            review: updatedReview
        });

    } catch (error) {
        console.error("Update review error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while updating review."
        });
    }
};

// ============================================
// Delete My Review
// ============================================

const deleteReview = async (req, res) => {
    try {
        const review = await Review.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!review) {
            return res.status(404).json({
                success: false,
                message: "Review not found."
            });
        }

        const productId = review.product;

        await Review.findByIdAndDelete(review._id);

        await updateProductRating(productId);

        return res.status(200).json({
            success: true,
            message: "Review deleted successfully."
        });

    } catch (error) {
        console.error("Delete review error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while deleting review."
        });
    }
};

// ============================================
// Exports
// ============================================

module.exports = {
    getProductReviews,
    addReview,
    updateReview,
    deleteReview
};
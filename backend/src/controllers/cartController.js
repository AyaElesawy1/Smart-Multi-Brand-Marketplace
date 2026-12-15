const Cart = require("../models/Cart");
const Product = require("../models/Product");
const mongoose = require("mongoose");

// Populate cart products and brands
const populateCart = (cartId) => {
    return Cart.findById(cartId).populate({
        path: "items.product",
        select: "name slug images price discountPercentage brand status",
        populate: {
            path: "brand",
            select: "name slug logo"
        }
    });
};


// Get user's cart
// GET /api/cart

const getCart = async (req, res) => {
    try {
        let cart = await Cart.findOne({ user: req.user._id })
            .populate({
                path: "items.product",
                select: "name slug images price discountPercentage brand status",
                populate: {
                    path: "brand",
                    select: "name slug logo"
                }
            });

        if (!cart) {
            cart = await Cart.create({
                user: req.user._id,
                items: []
            });
        }

        res.status(200).json({
            success: true,
            cart
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch cart.",
            error: error.message
        });
    }
};


// Add product to cart
// POST /api/cart
//  Private
const addToCart = async (req, res) => {
    try {
        const { productId, variantId, quantity = 1 } = req.body;

        if (
            !mongoose.isValidObjectId(productId) ||
            !mongoose.isValidObjectId(variantId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid product or variant ID."
            });
        }

        if (!Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be a positive integer."
            });
        }

        const product = await Product.findOne({
            _id: productId,
            status: "active"
        });

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found or unavailable."
            });
        }

        const variant = product.variants.id(variantId);

        if (!variant) {
            return res.status(404).json({
                success: false,
                message: "Product variant not found."
            });
        }

        const availableStock = variant.stock - variant.reservedStock;

        if (availableStock < quantity) {
            return res.status(400).json({
                success: false,
                message: "Not enough stock available.",
                availableStock
            });
        }

        let cart = await Cart.findOne({ user: req.user._id });

        if (!cart) {
            cart = new Cart({
                user: req.user._id,
                items: []
            });
        }

        const existingItem = cart.items.find(
            item =>
                item.product.toString() === productId &&
                item.variantId.toString() === variantId
        );

        const newQuantity = existingItem
            ? existingItem.quantity + quantity
            : quantity;

        if (newQuantity > availableStock) {
            return res.status(400).json({
                success: false,
                message: "Requested quantity exceeds available stock.",
                availableStock
            });
        }

        const currentPrice = Number(
            (product.price * (1 - product.discountPercentage / 100)).toFixed(2)
        );

        if (existingItem) {
            existingItem.quantity = newQuantity;
            existingItem.priceAtAddition = currentPrice;
        } else {
            cart.items.push({
                product: product._id,
                variantId: variant._id,
                selectedSize: variant.size,
                selectedColor: variant.color,
                quantity,
                priceAtAddition: currentPrice
            });
        }

        await cart.save();

        const updatedCart = await populateCart(cart._id);

        res.status(200).json({
            success: true,
            message: "Product added to cart successfully.",
            cart: updatedCart
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to add product to cart.",
            error: error.message
        });
    }
};


// Update cart item quantity
// PUT /api/cart/:itemId
// Private
const updateCartItem = async (req, res) => {
    try {
        const { quantity } = req.body;

        if (!mongoose.isValidObjectId(req.params.itemId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid cart item ID."
            });
        }

        if (!Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be a positive integer."
            });
        }

        const cart = await Cart.findOne({ user: req.user._id });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart not found."
            });
        }

        const item = cart.items.id(req.params.itemId);

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Cart item not found."
            });
        }

        const product = await Product.findOne({
            _id: item.product,
            status: "active"
        });

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product is no longer available."
            });
        }

        const variant = product.variants.id(item.variantId);

        if (!variant) {
            return res.status(404).json({
                success: false,
                message: "Product variant is no longer available."
            });
        }

        const availableStock = variant.stock - variant.reservedStock;

        if (quantity > availableStock) {
            return res.status(400).json({
                success: false,
                message: "Requested quantity exceeds available stock.",
                availableStock
            });
        }

        item.quantity = quantity;

        await cart.save();

        const updatedCart = await populateCart(cart._id);

        res.status(200).json({
            success: true,
            message: "Cart item updated successfully.",
            cart: updatedCart
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to update cart item.",
            error: error.message
        });
    }
};



const removeCartItem = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.itemId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid cart item ID."
            });
        }

        const cart = await Cart.findOne({ user: req.user._id });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart not found."
            });
        }

        const item = cart.items.id(req.params.itemId);

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Cart item not found."
            });
        }

        item.deleteOne();

        await cart.save();

        // Fetch the updated cart with populated products and brands
        const updatedCart = await populateCart(cart._id);

        res.status(200).json({
            success: true,
            message: "Product removed from cart successfully.",
            cart: updatedCart
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to remove product from cart.",
            error: error.message
        });
    }
};


// Clear user's cart
// DELETE /api/cart
// Private
const clearCart = async (req, res) => {
    try {
        const cart = await Cart.findOne({ user: req.user._id });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart not found."
            });
        }

        cart.items = [];

        await cart.save();

        const updatedCart = await populateCart(cart._id);

        res.status(200).json({
            success: true,
            message: "Cart cleared successfully.",
            cart: updatedCart
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to clear cart.",
            error: error.message
        });
    }
};


module.exports = {getCart,addToCart,updateCartItem,removeCartItem,clearCart};
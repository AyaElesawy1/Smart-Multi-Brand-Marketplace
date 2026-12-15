const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product"
    },
    productName: {
        type: String,
        required: true
    },
    productImage: {
        type: String
    },
    brand: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Brand",
        required: true
    },
    variantId: {
        type: mongoose.Schema.Types.ObjectId
    },
    size: {
        type: String
    },
    color: {
        type: String
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    quantity: {
        type: Number,
        required: true,
        min: 1
    },
    
    subtotal: {
        type: Number,
        required: true,
        min: 0
    },

    couponDiscount: {
        type: Number,
        default: 0,
        min: 0
    },
   
    finalSubtotal: {
        type: Number,
        default: 0,
        min: 0
    }
});



const vendorOrderSchema = new mongoose.Schema({
    brand: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Brand",
        required: true
    },
    items: [orderItemSchema],
    subtotal: {
        type: Number,
        required: true,
        min: 0
    },
    discount: {
        type: Number,
        default: 0,
        min: 0
    },
    status: {
        type: String,
        enum: [
            "pending",
            "processing",
            "shipped",
            "delivered",
            "cancelled"
        ],
        default: "pending"
    }
});


const orderSchema = new mongoose.Schema({
    orderNumber: {
        type: String,
        required: true,
        unique: true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    vendorOrders: [vendorOrderSchema],
    shippingAddress: {
        fullName: {
            type: String,
            required: true
        },
        phone: {
            type: String,
            required: true,
            trim: true,
            match: /^01[0125]\d{8}$/
        },
        street: {
            type: String,
            required: true
        },
        city: {
            type: String,
            required: true
        },
        governorate: {
            type: String,
            required: true
        },
        postalCode: String
    },
    subtotal: {
        type: Number,
        required: true,
        min: 0
    },
    shippingFee: {
        type: Number,
        default: 0,
        min: 0
    },
    discount: {
        type: Number,
        default: 0,
        min: 0
    },
    totalAmount: {
        type: Number,
        required: true,
        min: 0
    },
    coupon: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Coupon"
    },
    
    
    couponUsageReleased: {
        type: Boolean,
        default: false
    },
    paymentMethod: {
        type: String,
        enum: ["cash_on_delivery"],
        default: "cash_on_delivery",
        required: true
    },
    paymentStatus: {
        type: String,
        enum: [
            "pending",
            "paid"
        ],
        default: "pending"
    },
    orderStatus: {
        type: String,
        enum: [
            "pending",
            "confirmed",
            "processing",
            "shipped",
            "delivered",
            "cancelled"
        ],
        default: "pending"
    }
}, {
    timestamps: true
});

module.exports = mongoose.model("Order", orderSchema);
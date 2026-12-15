const mongoose = require("mongoose");

// email validation
const isValidEmail = (email) => {
    if (typeof email !== "string" || email.length > 254) {
        return false;}
    const normalizedEmail = email.trim();
    const emailRegex =/^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/;
    const parts = normalizedEmail.split("@");
    if (parts.length !== 2) return false;
    const [local, domain] = parts;
    if (!local || local.length > 64 || local.startsWith(".") || local.endsWith(".") || local.includes("..") || domain.includes("..")) {
        return false;}
    return emailRegex.test(normalizedEmail);
};

// add schema
const addressSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: true,
        trim: true},
    phone: {
        type: String,
        required: true},
    street: {
        type: String,
        required: true},
    city: {
        type: String,
        required: true},
    governorate: {
        type: String,
        required: true},
    postalCode: {
        type: String},
    isDefault: {
        type: Boolean,
        default: false}
});

// user schema
const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true},
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        maxlength: 254,
        validate: {
            validator: isValidEmail,
            message: "Please enter a valid email address."}},
    password: {
        type: String,
        required: false,
        select: false},
    googleId: {
        type: String,
        unique: true,
        sparse: true},
    authProvider: {
        type: String,
        enum: ["local", "google"],
        default: "local"},
    emailVerified: {
        type: Boolean,
        default: false},
    phone: {
        type: String},
    role: {
        type: String,
        enum: ["customer", "brandAdmin"],
        default: "customer"},
    addresses: [addressSchema],
    favorites: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product"}],
    isActive: {
        type: Boolean,
        default: true}
}, {
    timestamps: true});

module.exports = mongoose.model("User", userSchema);
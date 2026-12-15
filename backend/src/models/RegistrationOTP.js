const mongoose = require("mongoose");
const registrationOTPSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true},
        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true,
            unique: true},
        password: {
            type: String,
            required: true},
        phone: {
            type: String,
            default: ""},
        otpHash: {
            type: String,
            required: true},
        expiresAt: {
            type: Date,
            required: true,
            index: {expires: 0}},
        attempts: {
            type: Number,
            default: 0},
        lastSentAt: {
            type: Date,
            default: Date.now}},
    {timestamps: true});

module.exports = mongoose.model("RegistrationOTP", registrationOTPSchema);
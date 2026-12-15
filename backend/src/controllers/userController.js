const User = require("../models/User");
const Product = require("../models/Product");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const { isValidEgyptianPhone } = require("../utils/validation");

// get profiles
const getMyProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).populate("favorites", "name price images averageRating");
        res.status(200).json({
            success: true,
            user});} 
        catch (error) {
        res.status(500).json({
            success: false,
            message: "Error while fetching profile."});}
};

// update profile
const updateMyProfile = async (req, res) => {
    try {
        const { name, phone } = req.body;
        const user = await User.findById(req.user._id);
        if (name !== undefined) {
            if (!name.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Name cannot be empty."});}
            user.name = name.trim();}
        if (phone !== undefined) {
            if (String(phone).trim() !== "" && !isValidEgyptianPhone(phone)) {
                return res.status(400).json({ success: false, message: "Phone must be a valid 11-digit Egyptian mobile number starting with 010, 011, 012 or 015." });}
            user.phone = String(phone).trim();}
        await user.save();
        res.status(200).json({
            success: true,
            message: "Profile updated successfully.",
            user});} 
        catch (error) {
        res.status(500).json({
            success: false,
            message: "Error while updating profile."});}
};

// changing pass
const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                message: "Please provide current and new password."});}
        if (newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: "New password must be at least 8 characters."});}
        const user = await User.findById(req.user._id).select("+password");
        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) {
            return res.status(400).json({
                success: false,
                message: "Current password is incorrect."});}
        user.password = await bcrypt.hash(newPassword, 12);
        await user.save();
        res.status(200).json({
            success: true,
            message: "Password changed successfully."});} 
        catch (error) {
        res.status(500).json({
            success: false,
            message: "Error while changing password."});}
};

// adding address
const addAddress = async (req, res) => {
    try {
        const {fullName, phone, street, city, governorate, postalCode, isDefault} = req.body;
        if (!fullName || !phone || !street || !city || !governorate) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required address fields."});}
        if (!isValidEgyptianPhone(phone)) {
            return res.status(400).json({ success: false, message: "Phone must be a valid 11-digit Egyptian mobile number starting with 010, 011, 012 or 015." });}
        const user = await User.findById(req.user._id);
        const shouldBeDefault =
            isDefault === true || user.addresses.length === 0;
        if (shouldBeDefault) {
            user.addresses.forEach(address => {
                address.isDefault = false;});}
        user.addresses.push({fullName, phone, street, city, governorate, postalCode, isDefault: shouldBeDefault});
        await user.save();
        res.status(201).json({
            success: true,
            message: "Address added successfully.",
            addresses: user.addresses});}
        catch (error) {
        res.status(500).json({
            success: false,
            message: "Error while adding address."});}
};

// updating address
const updateAddress = async (req, res) => {
    try {
        const { addressId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(addressId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid address ID."});}
        if (req.body.phone !== undefined && !isValidEgyptianPhone(req.body.phone)) {
            return res.status(400).json({ success: false, message: "Phone must be a valid 11-digit Egyptian mobile number starting with 010, 011, 012 or 015." });}
        const user = await User.findById(req.user._id);
        const address = user.addresses.id(addressId);
        if (!address) {
            return res.status(404).json({
                success: false,
                message: "Address not found."});}
        const allowedFields = ["fullName", "phone", "street", "city", "governorate", "postalCode"];
        allowedFields.forEach(field => {
            if (req.body[field] !== undefined) {
                address[field] = req.body[field];}});
        if (req.body.isDefault === true) {
            user.addresses.forEach(item => {
                item.isDefault = false;});
            address.isDefault = true;}
        await user.save();
        res.status(200).json({
            success: true,
            message: "Address updated successfully.",
            addresses: user.addresses});}
        catch (error) {
        res.status(500).json({
            success: false,
            message: "Error while updating address."});}
};

// deleting address
const deleteAddress = async (req, res) => {
    try {
        const { addressId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(addressId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid address ID."});}
        const user = await User.findById(req.user._id);
        const address = user.addresses.id(addressId);
        if (!address) {
            return res.status(404).json({
                success: false,
                message: "Address not found."});}
        const wasDefault = address.isDefault;
        address.deleteOne();
        if (wasDefault && user.addresses.length > 0) {
            user.addresses[0].isDefault = true;}
        await user.save();
        res.status(200).json({
            success: true,
            message: "Address deleted successfully.",
            addresses: user.addresses});} 
        catch (error) {
        res.status(500).json({
            success: false,
            message: "Error while deleting address."});}
};

// adding product to fav
const addFavorite = async (req, res) => {
    try {
        const { productId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID."});}
        const product = await Product.findOne({
            _id: productId,
            status: "active"});
        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found."});}
        const user = await User.findById(req.user._id);
        if (user.favorites.some(id => id.toString() === productId)) {
            return res.status(400).json({
                success: false,
                message: "Product is already in favorites."});}
        user.favorites.push(productId);
        await user.save();
        res.status(200).json({
            success: true,
            message: "Product added to favorites."});} 
        catch (error) {
        res.status(500).json({
            success: false,
            message: "Error while adding favorite."});}
};

// removing product from fav
const removeFavorite = async (req, res) => {
    try {
        const { productId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID."});}
        const user = await User.findById(req.user._id);
        user.favorites = user.favorites.filter(
            id => id.toString() !== productId);
        await user.save();
        res.status(200).json({
            success: true,
            message: "Product removed from favorites."});} 
        catch (error) {
        res.status(500).json({
            success: false,
            message: "Error while removing favorite."});}
};

// get fav
const getMyFavorites = async (req, res) => {
    try {
        const user = await User.findById(req.user._id)
            .populate({
                path: "favorites",
                match: { status: "active" },
                populate: {
                    path: "brand category",
                    select: "name slug logo"}});
        res.status(200).json({
            success: true,
            count: user.favorites.length,
            favorites: user.favorites});} 
        catch (error) {
        res.status(500).json({
            success: false,
            message: "Error while fetching favorites."});}
};

module.exports = {getMyProfile, updateMyProfile, changePassword, addAddress, updateAddress, deleteAddress, addFavorite, removeFavorite, getMyFavorites};
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const protect = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Not authorized. No token provided."});}
        const token = authHeader.split(" ")[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id);
        if (!user || !user.isActive) {
            return res.status(401).json({
                success: false,
                message: "User not found or account is inactive."});}
        req.user = user;
        next();} 
    catch (error) {
        return res.status(401).json({
            success: false,
            message: "Not authorized. Invalid or expired token."});}
};

module.exports = { protect };
const express = require("express");
const cors = require("cors");
require("dotenv").config();
const connectDB = require("./config/db");

// routes
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const brandRoutes = require("./routes/brandRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const productRoutes = require("./routes/productRoutes");
const cartRoutes = require("./routes/cartRoutes");
const orderRoutes = require("./routes/orderRoutes");
const couponRoutes = require("./routes/couponRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const outfitRoutes = require("./routes/outfitRoutes");
const brandPortalRoutes = require("./routes/brandPortalRoutes");
const app = express();

// middleware
app.use(cors());
app.use(express.json());

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/brands", brandRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/coupons", couponRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/outfits", outfitRoutes);
app.use("/api/brand-portal", brandPortalRoutes);

// home Route
app.get("/", (req, res) => {res.json({message: "Welcome to MIXORA API", status: "Server is running"});});

// health check
app.get("/api/health", (req, res) => {res.json({success: true, message: "MIXORA API is working!"});});

// start server
const PORT = process.env.PORT || 5000;
const startServer = async () => {
    await connectDB();
    app.listen(PORT, () => {console.log(`MIXORA API is running on port ${PORT}`);});};
startServer();
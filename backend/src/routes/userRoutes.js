const express = require("express");
const router = express.Router();
const {
    getMyProfile,
    updateMyProfile,
    changePassword,
    addAddress,
    updateAddress,
    deleteAddress,
    addFavorite,
    removeFavorite,
    getMyFavorites} = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");
router.use(protect);

// profile
router.get("/profile", getMyProfile);
router.put("/profile", updateMyProfile);
router.put("/change-password", changePassword);

// addresses
router.post("/addresses", addAddress);
router.put("/addresses/:addressId", updateAddress);
router.delete("/addresses/:addressId", deleteAddress);

// fav
router.get("/favorites", getMyFavorites);
router.post("/favorites/:productId", addFavorite);
router.delete("/favorites/:productId", removeFavorite);

module.exports = router;
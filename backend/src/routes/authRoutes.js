const express = require("express");
const router = express.Router();
const {
    register,
    verifyRegistrationOTP,
    resendRegistrationOTP,
    googleLogin,
    login,
    getMe} = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

// email registration, OTP
router.post("/register", register);
router.post("/verify-otp", verifyRegistrationOTP);
router.post("/resend-otp", resendRegistrationOTP);

// google auth
router.post("/google", googleLogin);
router.post("/login", login);
router.get("/me", protect, getMe);

module.exports = router;
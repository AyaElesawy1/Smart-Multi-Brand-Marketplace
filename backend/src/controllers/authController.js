const User = require("../models/User");
const RegistrationOTP = require("../models/RegistrationOTP");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { OAuth2Client } = require("google-auth-library");
const { sendRegistrationOTP } = require("../services/emailService");
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const OTP_EXPIRY_MINUTES = 5;
const OTP_RESEND_DELAY = 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;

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

// JWT
const generateToken = (userId) => {
    return jwt.sign(
        { id: userId },
        process.env.JWT_SECRET,
        { expiresIn: "7d" });};

// OTP 
const generateOTP = () => {return crypto.randomInt(100000, 1000000).toString();};
const hashOTP = (otp) => {
    return crypto.createHash("sha256").update(otp).digest("hex");};
const getExpiryDate = () => {
    return new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);};
const getUserResponse = (user) => ({
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role});

// Sending OTP
const register = async (req, res) => {
    try {
        const { name, email, password, phone } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Name, email and password are required."});}
        if (
            typeof name !== "string" ||
            !name.trim() ||
            name.trim().length > 100) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid name."});}
        if (typeof email !== "string") {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address."});}
        const normalizedEmail = email.trim().toLowerCase();
        if (!isValidEmail(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address."});}
        if (typeof password !== "string" || password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters."});}
        const existingUser = await User.findOne({
            email: normalizedEmail});
        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email is already registered."});}
        const hashedPassword = await bcrypt.hash(password, 12);
        const otp = generateOTP();
        await RegistrationOTP.findOneAndDelete({
            email: normalizedEmail});
        const pendingRegistration = await RegistrationOTP.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            phone: phone || "",
            otpHash: hashOTP(otp),
            expiresAt: getExpiryDate(),
            attempts: 0,
            lastSentAt: new Date()});
        try {
            await sendRegistrationOTP(
                normalizedEmail,
                otp,
                name.trim());} 
            catch (emailError) {
            await RegistrationOTP.deleteOne({
                _id: pendingRegistration._id});
            console.error("OTP Email Error:", emailError);
            return res.status(500).json({
                success: false,
                message: "Unable to send verification email. Please try again."});}
        return res.status(200).json({
            success: true,
            message: "Verification code sent to your email.",
            email: normalizedEmail,
            expiresIn: OTP_EXPIRY_MINUTES * 60});} 
        catch (error) {
        console.error("Register Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error during registration."});}
};

// Verifying OTP
const verifyRegistrationOTP = async (req, res) => {
    try {
        const { email, otp } = req.body;
        if (
            typeof email !== "string" ||
            typeof otp !== "string" ||
            !/^\d{6}$/.test(otp)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid 6-digit verification code."});}
        const normalizedEmail = email.trim().toLowerCase();
        const pendingRegistration = await RegistrationOTP.findOne({
            email: normalizedEmail});
        if (!pendingRegistration) {
            return res.status(400).json({
                success: false,
                message: "Verification code expired or not found. Please register again."});}
        if (pendingRegistration.expiresAt <= new Date()) {
            await RegistrationOTP.deleteOne({
                _id: pendingRegistration._id});
            return res.status(400).json({
                success: false,
                message: "Verification code has expired. Please request a new one."});}
        if (pendingRegistration.attempts >= MAX_OTP_ATTEMPTS) {
            await RegistrationOTP.deleteOne({
                _id: pendingRegistration._id});
            return res.status(429).json({
                success: false,
                message: "Too many incorrect attempts. Please register again."});}
        const submittedHash = hashOTP(otp);
        const isValidOTP = crypto.timingSafeEqual(
            Buffer.from(submittedHash, "hex"),
            Buffer.from(pendingRegistration.otpHash, "hex"));
        if (!isValidOTP) {
            pendingRegistration.attempts += 1;
            await pendingRegistration.save();
            return res.status(400).json({
                success: false,
                message: "Incorrect verification code.",
                attemptsRemaining: MAX_OTP_ATTEMPTS - pendingRegistration.attempts});}
        const existingUser = await User.findOne({
            email: normalizedEmail});
        if (existingUser) {
            await RegistrationOTP.deleteOne({
                _id: pendingRegistration._id});
            return res.status(409).json({
                success: false,
                message: "Email is already registered."});}
        const user = await User.create({
            name: pendingRegistration.name,
            email: pendingRegistration.email,
            password: pendingRegistration.password,
            phone: pendingRegistration.phone,
            authProvider: "local",
            emailVerified: true});
        await RegistrationOTP.deleteOne({
            _id: pendingRegistration._id});
        const token = generateToken(user._id);
        return res.status(201).json({
            success: true,
            message: "Email verified and account created successfully.",
            token,
            user: getUserResponse(user)});} 
        catch (error) {
        console.error("Verify OTP Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error during email verification."});}
};

// resending OTP
const resendRegistrationOTP = async (req, res) => {
    try {
        const { email } = req.body;
        if (typeof email !== "string" || !isValidEmail(email.trim())) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address."});}
        const normalizedEmail = email.trim().toLowerCase();
        const pendingRegistration = await RegistrationOTP.findOne({
            email: normalizedEmail});
        if (!pendingRegistration) {
            return res.status(404).json({
                success: false,
                message: "Registration session not found. Please register again."});}
        if (pendingRegistration.expiresAt <= new Date()) {
            await RegistrationOTP.deleteOne({
                _id: pendingRegistration._id});
            return res.status(400).json({
                success: false,
                message: "Registration session expired. Please register again."});}
        const elapsed = Date.now() - pendingRegistration.lastSentAt.getTime();
        if (elapsed < OTP_RESEND_DELAY) {
            const remainingSeconds = Math.ceil(
                (OTP_RESEND_DELAY - elapsed) / 1000);
            return res.status(429).json({
                success: false,
                message: `Please wait ${remainingSeconds} seconds before requesting another code.`,
                remainingSeconds});}
        const otp = generateOTP();
        pendingRegistration.otpHash = hashOTP(otp);
        pendingRegistration.expiresAt = getExpiryDate();
        pendingRegistration.lastSentAt = new Date();
        pendingRegistration.attempts = 0;
        await pendingRegistration.save();
        try {
            await sendRegistrationOTP(
                normalizedEmail,
                otp,
                pendingRegistration.name
            );} 
        catch (emailError) {
            console.error("Resend OTP Email Error:", emailError);
            return res.status(500).json({
                success: false,
                message: "Unable to resend verification code. Please try again."});}
        return res.status(200).json({
            success: true,
            message: "A new verification code has been sent.",
            expiresIn: OTP_EXPIRY_MINUTES * 60});} 
        catch (error) {
        console.error("Resend OTP Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while resending verification code."});}
};

// google login/register
const googleLogin = async (req, res) => {
    try {
        const { credential } = req.body;
        if (!credential) {
            return res.status(400).json({
                success: false,
                message: "Google credential is required."});}
        if (!process.env.GOOGLE_CLIENT_ID) {
            console.error("GOOGLE_CLIENT_ID is missing.");
            return res.status(500).json({
                success: false,
                message: "Google authentication is not configured."});}
        const ticket = await googleClient.verifyIdToken({
            idToken: credential,
            audience: process.env.GOOGLE_CLIENT_ID});
        const payload = ticket.getPayload();
        if (!payload || !payload.email || !payload.sub) {
            return res.status(401).json({
                success: false,
                message: "Invalid Google account information."});}
        if (payload.email_verified !== true) {
            return res.status(403).json({
                success: false,
                message: "Please verify your Google email address."});}
        const normalizedEmail = payload.email.toLowerCase();
        let user = await User.findOne({
            googleId: payload.sub});
        if (!user) {
            user = await User.findOne({
                email: normalizedEmail});
            if (user) {
                user.googleId = payload.sub;
                if (!user.password) {
                    user.authProvider = "google";}
                user.emailVerified = true;
                await user.save();} 
            else {
                user = await User.create({
                    name: payload.name || normalizedEmail.split("@")[0],
                    email: normalizedEmail,
                    googleId: payload.sub,
                    authProvider: "google",
                    emailVerified: true});}
        }
        if (!user.isActive) {
            return res.status(403).json({
                success: false,
                message: "This account is inactive."});}
        const token = generateToken(user._id);
        return res.status(200).json({
            success: true,
            message: "Google authentication successful.",
            token,
            user: getUserResponse(user)});} 
        catch (error) {
        console.error("Google Login Error:", error);
        return res.status(401).json({
            success: false,
            message: "Google authentication failed. Please try again."});}
};

// login 
const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."});}
        if (typeof email !== "string") {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address."});}
        const normalizedEmail = email.trim().toLowerCase();
        if (!isValidEmail(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address."});}
        const user = await User.findOne({email: normalizedEmail}).select("+password");
        if (!user || !user.password) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."});}
        if (!user.isActive) {
            return res.status(403).json({
                success: false,
                message: "This account is inactive."});}
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."});}
        const token = generateToken(user._id);
        return res.status(200).json({
            success: true,
            message: "Login successful.",
            token,
            user: getUserResponse(user)});} 
        catch (error) {
        console.error("Login Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error during login."});}
};

// get user
const getMe = async (req, res) => {
    try {
        const user = req.user;
        return res.status(200).json({
            success: true,
            user: {
                ...getUserResponse(user),
                addresses: user.addresses,
                favorites: user.favorites}});} 
        catch (error) {
        console.error("Get Me Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while fetching user data."});}
};

module.exports = {register, verifyRegistrationOTP, resendRegistrationOTP, googleLogin, login, getMe};
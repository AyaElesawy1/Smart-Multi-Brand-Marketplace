const nodemailer = require("nodemailer");

// gmail transporter
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_APP_PASSWORD}
});

// sending OTP
const sendRegistrationOTP = async (email, otp, name) => {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_APP_PASSWORD) {
        throw new Error("Email configuration is missing.");}
    const mailOptions = {
        from: {
            name: "MIXORA",
            address: process.env.EMAIL_USER},
        to: email,
        subject: "Your MIXORA Verification Code", text: `Hello ${name},Welcome to MIXORA! Your email verification code is:${otp} This code expires in 5 minutes.If you did not request this code, please ignore this email.MIXORA Team`,
        html: `<div style="
            max-width: 520px;
            margin: 30px auto;
            padding: 35px;
            background: #ffffff;
            border: 1px solid #eee8df;
            font-family: Arial, sans-serif;
            color: #29251f;">
            <h1 style="
                text-align: center;
                letter-spacing: 5px;
                font-size: 30px;
                color: #29251f;">
                MIXORA
            </h1>
            <div style="
                width: 45px;
                height: 2px;
                background: #b59a78;
                margin: 20px auto;"></div>
            <h2 style="font-weight: 500;">
                Verify Your Email</h2>
            <p>Hello ${escapeHtml(name)},</p>
            <p>
                Welcome to MIXORA! Use the verification code below
                to complete creating your account.
            </p>
            <div style="
                background: #f8f5f0;
                padding: 22px;
                text-align: center;
                margin: 25px 0;
                letter-spacing: 10px;
                font-size: 32px;
                font-weight: bold;
                color: #29251f;">
                ${otp}
            </div>
            <p style="color: #777; font-size: 14px;">
                This code expires in <strong>5 minutes</strong>.
            </p>
            <p style="color: #999; font-size: 12px; margin-top: 30px;">
                If you did not request this code, please ignore this email.
            </p>
            <hr style="border: 0; border-top: 1px solid #eee8df;">
            <p style="
                text-align: center;
                color: #999;
                font-size: 12px;">
                © MIXORA. All rights reserved.
            </p> </div>`};
    return transporter.sendMail(mailOptions);
};

// escape HTML
const escapeHtml = (value = "") => {
    return String(value).replace(/[&<>"']/g, (char) => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"};
        return entities[char];});
};

module.exports = {sendRegistrationOTP};
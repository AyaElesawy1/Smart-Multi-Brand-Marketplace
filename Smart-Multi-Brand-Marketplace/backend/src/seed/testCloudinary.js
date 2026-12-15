require("dotenv").config();

const cloudinary = require("../config/cloudinary");

const imagePath =
    "C:/Users/Admin/OneDrive/Documents/MIXORA-JPG/WOMEN/Clothing/Dresses/Casual Dresses/casual-dress (1).jpg";

const testUpload = async () => {
    try {
        const result = await cloudinary.uploader.upload(imagePath, {
            folder: "MIXORA_TEST",
            public_id: "test-image",
            resource_type: "image"
        });

        console.log("Image uploaded successfully!");
        console.log("Image URL:", result.secure_url);

    } catch (error) {
        console.error("Upload failed:", error.message);
    }
};

testUpload();
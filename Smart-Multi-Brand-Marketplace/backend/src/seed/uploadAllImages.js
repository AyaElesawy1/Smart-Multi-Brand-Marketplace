require("dotenv").config();

const cloudinary = require("../config/cloudinary");
const fs = require("fs");
const path = require("path");

const ROOT_FOLDER =
    "C:/Users/Admin/OneDrive/Documents/MIXORA-JPG";

const OUTPUT_FILE = path.join(
    __dirname,
    "cloudinaryImages.json"
);

const getAllImages = (directory) => {
    let images = [];

    const entries = fs.readdirSync(directory, {
        withFileTypes: true
    });

    for (const entry of entries) {
        const fullPath = path.join(directory, entry.name);

        if (entry.isDirectory()) {
            images = images.concat(getAllImages(fullPath));
        } else if (/\.(jpg|jpeg)$/i.test(entry.name)) {
            images.push(fullPath);
        }
    }

    return images;
};

const createCloudinaryFolder = (relativeDirectory) => {
    return relativeDirectory
        .split(path.sep)
        .map(part =>
            part.toLowerCase()
                .replace(/&/g, "and")
                .replace(/[^a-z0-9-]/g, "-")
                .replace(/-+/g, "-")
                .replace(/^-|-$/g, "")
        )
        .join("/");
};

const uploadAllImages = async () => {
    try {
        const images = getAllImages(ROOT_FOLDER);

        console.log(`Found ${images.length} images.`);

        let uploadedImages = [];

        if (fs.existsSync(OUTPUT_FILE)) {
            uploadedImages = JSON.parse(
                fs.readFileSync(OUTPUT_FILE, "utf8")
            );
        }

        const uploadedPaths = new Set(
            uploadedImages.map(image => image.localPath)
        );

        const remainingImages = images.filter(image =>
            !uploadedPaths.has(path.relative(ROOT_FOLDER, image))
        );

        console.log(
            `Images remaining to upload: ${remainingImages.length}`
        );

        const batchSize = 20;

        for (
            let i = 0;
            i < remainingImages.length;
            i += batchSize
        ) {
            const batch = remainingImages.slice(
                i,
                i + batchSize
            );

            const results = await Promise.allSettled(
                batch.map(async imagePath => {
                    const relativePath = path.relative(
                        ROOT_FOLDER,
                        imagePath
                    );

                    const relativeDirectory = path.dirname(
                        relativePath
                    );

                    const fileName = path.parse(imagePath).name;

                    const folder = createCloudinaryFolder(
                        relativeDirectory
                    );

                    const result = await cloudinary.uploader.upload(
                        imagePath,
                        {
                            folder: `MIXORA/${folder}`,
                            public_id: fileName,
                            resource_type: "image",
                            overwrite: true
                        }
                    );

                    return {
                        localPath: relativePath,
                        publicId: result.public_id,
                        url: result.secure_url,
                        categoryPath: relativeDirectory
                    };
                })
            );

            results.forEach((result, index) => {
                if (result.status === "fulfilled") {
                    uploadedImages.push(result.value);
                } else {
                    console.error(
                        "Upload failed:",
                        batch[index],
                        result.reason.message
                    );
                }
            });

            fs.writeFileSync(
                OUTPUT_FILE,
                JSON.stringify(uploadedImages, null, 2)
            );

            console.log(
                `Progress: ${Math.min(
                    i + batchSize,
                    remainingImages.length
                )} / ${remainingImages.length} processed`
            );
        }

        console.log("\nUpload process finished!");
        console.log(`Successfully uploaded: ${uploadedImages.length}`);
        console.log(`Saved image data to: ${OUTPUT_FILE}`);

    } catch (error) {
        console.error("Upload process failed:", error.message);
    }
};

uploadAllImages();
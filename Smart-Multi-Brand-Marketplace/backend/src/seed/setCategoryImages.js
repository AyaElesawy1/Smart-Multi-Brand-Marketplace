require("dotenv").config({
    path: require("path").resolve(__dirname, "../../.env")
});

const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Category = require("../models/Category");
const images = require("./categoryImages.json");

// Usage:  node src/seed/setCategoryImages.js
// Reads categoryImages.json and saves each non-empty URL into Category.image.
// Keys look like:  women/shoes   or   women/clothing/dresses/casual-dresses
const run = async () => {
    try {
        await connectDB();

        let updated = 0;
        let notFound = 0;
        let skipped = 0;

        for (const [path, url] of Object.entries(images)) {
            if (path.startsWith("_")) continue;

            if (!url || !String(url).trim()) {
                skipped++;
                continue;
            }

            const [gender, ...slugs] = path.split("/");
            let parent = null;
            let category = null;

            for (const slug of slugs) {
                category = await Category.findOne({ gender, slug, parent });
                if (!category) break;
                parent = category._id;
            }

            if (!category) {
                console.log(`NOT FOUND: ${path}`);
                notFound++;
                continue;
            }

            category.image = String(url).trim();
            await category.save();
            console.log(`UPDATED:   ${path}`);
            updated++;
        }

        console.log(`\nDone. Updated: ${updated}, empty (skipped): ${skipped}, not found: ${notFound}`);
    } catch (error) {
        console.error("Set category images error:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.connection.close();
    }
};

run();

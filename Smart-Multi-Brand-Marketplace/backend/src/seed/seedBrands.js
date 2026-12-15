require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Brand = require("../models/Brand");

const brands = [
    {
        name: "VELORA",
        slug: "velora",
        description: "Women's clothing and fashion."
    },
    {
        name: "SOLEVA",
        slug: "soleva",
        description: "Women's shoes and footwear."
    },
    {
        name: "BAGÉ",
        slug: "bage",
        description: "Women's bags and handbags."
    },
    {
        name: "AURELLE",
        slug: "aurelle",
        description: "Women's fashion accessories."
    },
    {
        name: "MAVEN",
        slug: "maven",
        description: "Men's clothing and fashion."
    },
    {
        name: "STEPUP",
        slug: "stepup",
        description: "Men's shoes and footwear."
    },
    {
        name: "CARRYON",
        slug: "carryon",
        description: "Men's bags and backpacks."
    },
    {
        name: "VANTAGE",
        slug: "vantage",
        description: "Men's fashion accessories."
    }
];

const seedBrands = async () => {
    try {
        await connectDB();

        for (const brand of brands) {
            await Brand.findOneAndUpdate(
                { slug: brand.slug },
                {
                    $set: {
                        ...brand,
                        commissionRate: 10,
                        isActive: true
                    }
                },
                {
                    upsert: true,
                    returnDocument: "after",
                    runValidators: true,
                    setDefaultsOnInsert: true
                }
            );

            console.log(`Brand saved: ${brand.name}`);
        }

        console.log("\nAll 8 brands seeded successfully!");

    } catch (error) {
        console.error("Brands Seeding Failed:", error.message);
    } finally {
        await mongoose.disconnect();
    }
};

seedBrands();
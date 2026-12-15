require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Category = require("../models/Category");

// Categories Structure
const categoriesData = [
    // ###############################  WOMEN 
    {
        name: "Clothing",
        slug: "clothing",
        gender: "women",
        children: [
            {
                name: "Dresses",
                slug: "dresses",
                children: [
                    { name: "Casual Dresses", slug: "casual-dresses" },
                    { name: "Evening Dresses", slug: "evening-dresses" },
                    { name: "Party Dresses", slug: "party-dresses" },
                    { name: "Formal Dresses", slug: "formal-dresses" },
                    { name: "Maxi & Midi Dresses", slug: "maxi-midi-dresses" }
                ]
            },
            {
                name: "Tops & Blouses",
                slug: "tops-blouses",
                children: [
                    { name: "Blouses", slug: "blouses" },
                    { name: "Tops", slug: "tops" }
                ]
            },
            {
                name: "T-Shirts",
                slug: "t-shirts",
                children: [
                    { name: "Basic T-Shirts", slug: "basic-t-shirts" },
                    { name: "Printed T-Shirts", slug: "printed-t-shirts" }
                ]
            },
            {
                name: "Shirts",
                slug: "shirts",
                children: [
                    { name: "Casual Shirts", slug: "casual-shirts" },
                    { name: "Formal Shirts", slug: "formal-shirts" }
                ]
            },
            {
                name: "Trousers",
                slug: "trousers",
                children: [
                    { name: "Jeans", slug: "jeans" },
                    { name: "Tailored", slug: "tailored" }
                ]
            },
            {
                name: "Jackets & Coats",
                slug: "jackets-coats",
                children: [
                    { name: "Coats", slug: "coats" },
                    { name: "Jackets", slug: "jackets" }
                ]
            }
        ]
    },
    {
        name: "Shoes",
        slug: "shoes",
        gender: "women",
        children: [
            { name: "Sneakers", slug: "sneakers" },
            { name: "Heels", slug: "heels" },
            { name: "Boots", slug: "boots" }
        ]
    },
    {
        name: "Bags",
        slug: "bags",
        gender: "women",
        children: [
            { name: "Handbags", slug: "handbags" },
            { name: "Shoulder Bags", slug: "shoulder-bags" },
            { name: "Backpacks", slug: "backpacks" }
        ]
    },
    {
        name: "Accessories",
        slug: "accessories",
        gender: "women",
        children: [
            { name: "Jewelry", slug: "jewelry" },
            { name: "Watches", slug: "watches" },
            { name: "Sunglasses", slug: "sunglasses" },
            { name: "Belts", slug: "belts" }
        ]
    },

    // ######################################   MEN 
    {
        name: "Clothing",
        slug: "clothing",
        gender: "men",
        children: [
            {
                name: "T-Shirts",
                slug: "t-shirts",
                children: [
                    { name: "Basic T-Shirts", slug: "basic-t-shirts" },
                    { name: "Printed T-Shirts", slug: "printed-t-shirts" }
                ]
            },
            {
                name: "Shirts",
                slug: "shirts",
                children: [
                    { name: "Casual Shirts", slug: "casual-shirts" },
                    { name: "Formal Shirts", slug: "formal-shirts" }
                ]
            },
            {
                name: "Trousers",
                slug: "trousers",
                children: [
                    { name: "Jeans", slug: "jeans" },
                    { name: "Tailored", slug: "tailored" }
                ]
            },
            {
                name: "Jackets & Hoodies",
                slug: "jackets-hoodies",
                children: [
                    { name: "Hoodies", slug: "hoodies" },
                    { name: "Jackets", slug: "jackets" }
                ]
            },
            {
                name: "Formal Wear",
                slug: "formal-wear",
                children: [
                    { name: "Blazers", slug: "blazers" },
                    { name: "Suits", slug: "suits" }
                ]
            }
        ]
    },
    {
        name: "Shoes",
        slug: "shoes",
        gender: "men",
        children: [
            { name: "Sneakers", slug: "sneakers" },
            { name: "Formal Shoes", slug: "formal-shoes" }
        ]
    },
    {
        name: "Bags",
        slug: "bags",
        gender: "men",
        children: [
            { name: "Backpacks", slug: "backpacks" },
            { name: "Crossbody Bags", slug: "crossbody-bags" }
        ]
    },
    {
        name: "Accessories",
        slug: "accessories",
        gender: "men",
        children: [
            { name: "Watches", slug: "watches" },
            { name: "Wallets", slug: "wallets" },
            { name: "Belts", slug: "belts" },
            { name: "Sunglasses", slug: "sunglasses" }
        ]
    }
];

// Create or update a category
const saveCategory = async (data, gender, parent = null) => {
    const category = await Category.findOneAndUpdate(
        {
            name: data.name,
            gender,
            parent
        },
        {
            $set: {
                name: data.name,
                slug: data.slug,
                gender,
                parent,
                isActive: true
            }
        },
        {
            new: true,
            upsert: true,
            runValidators: true
        }
    );

    console.log(`Category saved: ${gender} / ${data.name}`);

    if (data.children && data.children.length > 0) {
        for (const child of data.children) {
            await saveCategory(child, gender, category._id);
        }
    }

    return category;
};

// Seed Categories
const seedCategories = async () => {
    try {
        await connectDB();

        for (const category of categoriesData) {
            await saveCategory(category, category.gender);
        }

        const total = await Category.countDocuments();

        console.log("\nAll categories seeded successfully!");
        console.log(`Total categories in database: ${total}`);

    } catch (error) {
        console.error("Category Seeding Error:", error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.connection.close();
    }
};

seedCategories();
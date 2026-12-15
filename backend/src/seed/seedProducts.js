require("dotenv").config({
    path: require("path").resolve(__dirname, "../../.env")
});

const mongoose = require("mongoose");

const connectDB = require("../config/db");

const Product = require("../models/Product");
const Brand = require("../models/Brand");
const Category = require("../models/Category");
const productsData = require("./productsData.json");
const cloudinaryImages = require("./cloudinaryImages.json");
const brandMapping = {
    women: {
        clothing: "velora",
        shoes: "soleva",
        bags: "bage",
        accessories: "aurelle"
    },

    men: {
        clothing: "maven",
        shoes: "stepup",
        bags: "carryon",
        accessories: "vantage"
    }
};
const normalizePath = (filePath) => {
    return filePath.replace(/\\/g, "/").toLowerCase();
};

const generateSlug = (name) => {
    return name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
};

const generateSKU = (brandSlug, productSlug) => {
    return `${brandSlug.toUpperCase()}-${productSlug.toUpperCase()}`;
};

const findImage = (localPath) => {
    return cloudinaryImages.find(
        (image) =>
            normalizePath(image.localPath) ===
            normalizePath(localPath)
    );
};

const getProductInfo = (categoryPath) => {
    const parts = categoryPath.split(/[\\/]/);

    const gender = parts[0].toLowerCase();
    const mainCategory = parts[1].toLowerCase();

    const brandSlug = brandMapping[gender]?.[mainCategory];

    return {
        gender,
        categoryParts: parts.slice(1),
        brandSlug
    };
};

const findCategoryByPath = async (categoryParts, gender) => {
    let parent = null;
    let category = null;

    for (const name of categoryParts) {
        category = await Category.findOne({
            name,
            gender,
            parent
        });

        if (!category) {
            return null;
        }

        parent = category._id;
    }

    return category;
};

const isSameProduct = (existingProduct, category, image) => {
    if (!existingProduct) {
        return false;
    }

    const sameCategory =
        existingProduct.category.toString() ===
        category._id.toString();

    const sameImage = existingProduct.images?.some(
        (existingImage) =>
            existingImage.url === image.url
    );

    return sameCategory && sameImage;
};
const seedProducts = async () => {
    try {
        console.log("\n========== MEN FORMAL SHOES SEED ==========\n");

        await connectDB();

        if (!Array.isArray(productsData)) {
            throw new Error("productsData.json must contain an array.");
        }

        if (!Array.isArray(cloudinaryImages)) {
            throw new Error("cloudinaryImages.json must contain an array.");
        }


        const formalShoesProducts = productsData.filter((item) => {
            return /^MEN\\Shoes\\Formal Shoes\\formal-shoes \(\d+\)\.jpg$/i
                .test(item.localPath || "");
        });

        console.log(
            `Formal Shoes found: ${formalShoesProducts.length}`
        );

        if (formalShoesProducts.length !== 30) {
            throw new Error(
                `Expected exactly 30 Formal Shoes, found ${formalShoesProducts.length}. No products were processed.`
            );
        }

        let added = 0;
        let skipped = 0;
        let failed = 0;

        for (const item of formalShoesProducts) {
            try {
                if (
                    !item.localPath ||
                    !item.name ||
                    !item.description
                ) {
                    throw new Error(
                        "Missing localPath, name, or description."
                    );
                }

                if (
                    typeof item.price !== "number" ||
                    !Number.isFinite(item.price) ||
                    item.price < 0
                ) {
                    throw new Error(
                        "A valid product price is required."
                    );
                }

                // Find Cloudinary image
                const image = findImage(item.localPath);

                if (!image) {
                    throw new Error(
                        `Image not found: ${item.localPath}`
                    );
                }

                // Get brand and category information
                const {
                    gender,
                    categoryParts,
                    brandSlug
                } = getProductInfo(image.categoryPath);

                if (
                    gender !== "men" ||
                    brandSlug !== "stepup"
                ) {
                    throw new Error(
                        "Product does not belong to Men's Stepup."
                    );
                }

                if (
                    categoryParts.length !== 2 ||
                    categoryParts[0] !== "Shoes" ||
                    categoryParts[1] !== "Formal Shoes"
                ) {
                    throw new Error(
                        `Unexpected category path: ${image.categoryPath}`
                    );
                }

                // Find brand
                const brand = await Brand.findOne({
                    slug: brandSlug
                });

                if (!brand) {
                    throw new Error(
                        `Brand not found: ${brandSlug}`
                    );
                }

                // Find exact category hierarchy
                const category = await findCategoryByPath(
                    categoryParts,
                    gender
                );

                if (!category) {
                    throw new Error(
                        `Category not found: ${image.categoryPath}`
                    );
                }

                if (category.name !== "Formal Shoes") {
                    throw new Error(
                        `Unexpected category: ${category.name}`
                    );
                }


                const baseSlug = generateSlug(item.name);

                if (!baseSlug) {
                    throw new Error(
                        "Could not generate a valid product slug."
                    );
                }

                let slug = baseSlug;
                let skuSuffix = "";

                const existingProduct = await Product.findOne({
                    brand: brand._id,
                    slug: baseSlug
                });

                if (existingProduct) {
                    if (
                        isSameProduct(
                            existingProduct,
                            category,
                            image
                        )
                    ) {
                        console.log(
                            `SKIPPED: ${item.name} (already exists in Formal Shoes)`
                        );

                        skipped++;
                        continue;
                    }

                    slug = `${baseSlug}-formal-shoes`;
                    skuSuffix = "-FS";

                    const alternativeProduct = await Product.findOne({
                        brand: brand._id,
                        slug
                    });

                    if (alternativeProduct) {

                        if (
                            isSameProduct(
                                alternativeProduct,
                                category,
                                image
                            )
                        ) {
                            console.log(
                                `SKIPPED: ${item.name} (Formal Shoes version already exists)`
                            );

                            skipped++;
                            continue;
                        }

                        throw new Error(
                            `Alternative slug already belongs to another product: ${slug}`
                        );
                    }

                    console.log(
                        `DUPLICATE NAME: Using alternative slug: ${slug}`
                    );
                }

                const discountPercentage =
                    item.discountPercentage ?? 0;

                if (
                    typeof discountPercentage !== "number" ||
                    discountPercentage < 0 ||
                    discountPercentage > 100
                ) {
                    throw new Error(
                        "Invalid discount percentage."
                    );
                }

                const variants = item.variants?.length
                    ? item.variants.map((variant) => ({
                        ...variant,

                        ...(skuSuffix && variant.sku
                            ? {
                                sku: `${variant.sku}${skuSuffix}`
                            }
                            : {})
                    }))
                    : [
                        {
                            sku: generateSKU(
                                brandSlug,
                                slug
                            ),
                            stock: 0,
                            reservedStock: 0
                        }
                    ];

                const product = new Product({
                    name: item.name,
                    slug,
                    description: item.description,

                    brand: brand._id,
                    category: category._id,
                    gender,

                    price: item.price,
                    discountPercentage,

                    images: [
                        {
                            url: image.url,
                            publicId: image.publicId,
                            alt: item.name,
                            isPrimary: true
                        }
                    ],

                    variants,

                    averageRating: 0,
                    ratingsCount: 0,
                    isFeatured: false,
                    status: "draft"
                });

                await product.save();

                console.log(`ADDED: ${item.name}`);

                added++;

            } catch (error) {
                console.error(
                    `FAILED: ${item.name || item.localPath}`
                );

                console.error(error.message);

                failed++;
            }
        }

        console.log("\n========== MEN FORMAL SHOES SUMMARY ==========");

        console.log(`Total: ${formalShoesProducts.length}`);
        console.log(`Added: ${added}`);
        console.log(`Skipped: ${skipped}`);
        console.log(`Failed: ${failed}`);

        console.log("==============================================\n");

    } catch (error) {
        console.error("\nSeed Error:", error.message);

    } finally {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
            console.log("MongoDB Disconnected.");
        }
    }
};
seedProducts();
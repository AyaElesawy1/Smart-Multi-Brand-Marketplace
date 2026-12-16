require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const User = require("./src/models/User");
const Brand = require("./src/models/Brand");

const brandAccounts = [
    {
        brand: "VELORA",
        email: "velora@mixora.com",
        password: "Velora@Mixora#2026"
    },
    {
        brand: "SOLEVA",
        email: "soleva@mixora.com",
        password: "Soleva@Mixora#2026"
    },
    {
        brand: "BAGÉ",
        email: "bage@mixora.com",
        password: "Bage@Mixora#2026"
    },
    {
        brand: "AURELLE",
        email: "aurelle@mixora.com",
        password: "Aurelle@Mixora#2026"
    },
    {
        brand: "MAVEN",
        email: "maven@mixora.com",
        password: "Maven@Mixora#2026"
    },
    {
        brand: "STEPUP",
        email: "stepup@mixora.com",
        password: "Stepup@Mixora#2026"
    },
    {
        brand: "CARRYON",
        email: "carryon@mixora.com",
        password: "Carryon@Mixora#2026"
    },
    {
        brand: "VANTAGE",
        email: "vantage@mixora.com",
        password: "Vantage@Mixora#2026"
    }
];

const seedBrandAdmins = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        console.log("MongoDB Connected Successfully!\n");

        for (const account of brandAccounts) {

            // Find Brand
            const brand = await Brand.findOne({
                name: account.brand
            });

            if (!brand) {
                throw new Error(`Brand not found: ${account.brand}`);
            }

            // Find User
            let user = await User.findOne({
                email: account.email
            }).select("+password");

            // Hash Password
            const hashedPassword = await bcrypt.hash(
                account.password,
                12
            );

            if (user) {

                // Check Role
                if (user.role !== "brandAdmin") {
                    throw new Error(
                        `Email ${account.email} belongs to a non-brandAdmin user.`
                    );
                }

                // Update Password
                user.password = hashedPassword;

                await user.save();

                console.log(`Password updated: ${account.email}`);

            } else {

                // Create New Brand Admin
                user = await User.create({
                    name: `${account.brand} Admin`,
                    email: account.email,
                    password: hashedPassword,
                    role: "brandAdmin"
                });

                console.log(`Account created: ${account.email}`);
            }

            // Check Brand Owner
            if (
                brand.owner &&
                brand.owner.toString() !== user._id.toString()
            ) {
                throw new Error(
                    `${account.brand} is already assigned to another owner.`
                );
            }

            // Link User to Brand
            brand.owner = user._id;

            await brand.save();

            console.log(`${account.brand} linked successfully.\n`);
        }

        console.log("==================================");
        console.log("All Brand Admin Accounts Ready!");
        console.log("==================================");

    } catch (error) {

        console.error("\nSeed Error:", error.message);

        process.exitCode = 1;

    } finally {

        await mongoose.disconnect();

    }
};

seedBrandAdmins();
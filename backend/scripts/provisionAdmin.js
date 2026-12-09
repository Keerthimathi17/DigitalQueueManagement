const path = require("path");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const User = require("../models/User");

dotenv.config({ path: path.join(__dirname, "..", ".env") });

const provisionAdmin = async () => {
    const name = (process.env.ADMIN_NAME || "").trim();
    const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;

    if (!process.env.MONGO_URI || !name || !email || !password) {
        throw new Error("Set MONGO_URI, ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD before provisioning an admin");
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new Error("ADMIN_EMAIL must be a valid email address");
    }
    if (typeof password !== "string" || password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
        throw new Error("ADMIN_PASSWORD must contain 8-72 characters/bytes");
    }

    await mongoose.connect(process.env.MONGO_URI, { dbName: "QueueFlowDB" });
    const existing = await User.findOne({ email }).select("+password");
    if (existing) {
        if (existing.role !== "admin") {
            throw new Error("This email belongs to a non-admin account");
        }
        console.log("Admin account already exists");
    } else {
        await User.create({ name, email, password, role: "admin" });
        console.log("Admin account provisioned");
    }
};

provisionAdmin()
    .catch((error) => {
        console.error(error.message);
        process.exitCode = 1;
    })
    .finally(async () => {
        await mongoose.disconnect();
    });

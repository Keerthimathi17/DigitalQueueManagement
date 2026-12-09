const path = require("path");
const crypto = require("crypto");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const app = require("../server");
const connectDB = require("../config/db");
const User = require("../models/User");

dotenv.config({ path: path.resolve(__dirname, "..", ".env") });
let temporaryEmail;

const assertStatus = (response, expected, label) => {
    if (response.status !== expected) {
        throw new Error(`${label}: expected HTTP ${expected}, received ${response.status}`);
    }
};

const run = async () => {
    if (!process.env.MONGO_URI) {
        throw new Error("MONGO_URI is required to run integration checks");
    }
    await connectDB();

    const suffix = crypto.randomBytes(8).toString("hex");
    const email = `queueflow-check-${suffix}@example.invalid`;
    temporaryEmail = email;
    const registerNumber = `QFCHECK${suffix.toUpperCase()}`;
    const password = `Qf-${crypto.randomBytes(18).toString("hex")}!`;
    const server = await new Promise((resolve, reject) => {
        const instance = app.listen(0, "127.0.0.1", () => resolve(instance));
        instance.once("error", reject);
    });

    try {
        const baseUrl = `http://127.0.0.1:${server.address().port}/api`;
        const registerResponse = await fetch(`${baseUrl}/auth/register/student`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: "QueueFlow Integration Check",
                email,
                password,
                registerNumber,
                department: "CSE",
                year: "1"
            })
        });
        assertStatus(registerResponse, 201, "Student registration");
        const registration = await registerResponse.json();
        if (!registration.token || registration.user?.role !== "student") {
            throw new Error("Student registration did not return authentication data");
        }

        const loginResponse = await fetch(`${baseUrl}/auth/student/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password })
        });
        assertStatus(loginResponse, 200, "Student login");
        const login = await loginResponse.json();
        const authorization = { Authorization: `Bearer ${login.token}` };

        const profileResponse = await fetch(`${baseUrl}/user/profile`, { headers: authorization });
        assertStatus(profileResponse, 200, "Authenticated profile");
        const profile = await profileResponse.json();
        if (profile.user?.email !== email || Object.prototype.hasOwnProperty.call(profile.user, "password")) {
            throw new Error("Profile response is missing expected data or exposes a password");
        }

        const adminResponse = await fetch(`${baseUrl}/admin/dashboard`, { headers: authorization });
        assertStatus(adminResponse, 403, "Role authorization");

        const invalidTokenResponse = await fetch(`${baseUrl}/tokens`, {
            method: "POST",
            headers: { ...authorization, "Content-Type": "application/json" },
            body: JSON.stringify({})
        });
        assertStatus(invalidTokenResponse, 400, "Token request validation");

        const publicAdminResponse = await fetch(`${baseUrl}/auth/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: "Forbidden Admin",
                email: `forbidden-${suffix}@example.invalid`,
                password,
                role: "admin"
            })
        });
        assertStatus(publicAdminResponse, 403, "Public admin registration rejection");

        console.log("Backend integration checks passed");
    } finally {
        await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
        await User.deleteOne({ email: temporaryEmail });
        await mongoose.disconnect();
    }
};

run().catch(async (error) => {
    console.error(error.message);
    try {
        if (temporaryEmail) {
            await User.deleteOne({ email: temporaryEmail });
        }
        await mongoose.disconnect();
    } catch (cleanupError) {
        console.error("Integration check cleanup failed");
    }
    process.exitCode = 1;
});

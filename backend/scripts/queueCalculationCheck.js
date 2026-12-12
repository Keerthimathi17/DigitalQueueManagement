const crypto = require("crypto");
const path = require("path");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");

dotenv.config({ path: path.resolve(__dirname, "..", ".env") });

const app = require("../server");
const connectDB = require("../config/db");
const Service = require("../models/Service");
const Settings = require("../models/Settings");
const Token = require("../models/Token");
const User = require("../models/User");

const createdUserIds = [];
const createdServiceIds = [];
const createdTokenIds = [];
let originalSettings;
let server;

const assert = (condition, message) => {
    if (!condition) throw new Error(message);
};

const request = async (baseUrl, route, token, options = {}) => {
    const response = await fetch(`${baseUrl}${route}`, {
        ...options,
        headers: {
            Authorization: `Bearer ${token}`,
            ...(options.body ? { "Content-Type": "application/json" } : {})
        }
    });
    return { status: response.status, body: await response.json() };
};

const sign = (user) => jwt.sign(
    { id: String(user._id), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "10m" }
);

const createUser = async (role, suffix, department = "") => {
    const user = await User.create({
        name: `Queue Check ${role}`,
        email: `queue-check-${role}-${suffix}@example.invalid`,
        password: `Qf-${crypto.randomBytes(16).toString("hex")}!`,
        role,
        department,
        registerNumber: role === "student" ? `QFQC${suffix}` : undefined
    });
    createdUserIds.push(user._id);
    return user;
};

const createToken = async (baseUrl, studentJwt, serviceId, purpose) => {
    const response = await request(baseUrl, "/tokens", studentJwt, {
        method: "POST",
        body: JSON.stringify({
            serviceId: String(serviceId),
            purpose,
            visitDate: new Date().toISOString().slice(0, 10)
        })
    });
    assert(response.status === 201, `Token creation failed: ${response.body.message}`);
    createdTokenIds.push(response.body.token._id);
    return response.body.token;
};

const run = async () => {
    if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
        throw new Error("MONGO_URI and JWT_SECRET are required");
    }
    await connectDB();
    originalSettings = await Settings.findOne({ key: "queueflow" }).lean();

    const suffix = crypto.randomBytes(6).toString("hex");
    const student = await createUser("student", suffix);
    const outsider = await createUser("student", `${suffix}-outsider`);
    const staff = await createUser("staff", suffix, "Accounts");
    const admin = await createUser("admin", suffix);
    const accountsService = await Service.create({
        name: `Accounts Queue ${suffix}`,
        department: "Accounts",
        assignedStaff: [staff._id]
    });
    const libraryService = await Service.create({
        name: `Library Queue ${suffix}`,
        department: "Library"
    });
    createdServiceIds.push(accountsService._id, libraryService._id);
    staff.assignedServices = [accountsService._id];
    await staff.save();

    server = await new Promise((resolve, reject) => {
        const instance = app.listen(0, "127.0.0.1", () => resolve(instance));
        instance.once("error", reject);
    });
    const baseUrl = `http://127.0.0.1:${server.address().port}/api`;
    const studentJwt = sign(student);
    const outsiderJwt = sign(outsider);
    const staffJwt = sign(staff);
    const adminJwt = sign(admin);

    await Settings.findOneAndUpdate(
        { key: "queueflow" },
        { $set: { averageServiceTimeMinutes: 10 } },
        { upsert: true, new: true, runValidators: true }
    );

    const first = await createToken(baseUrl, studentJwt, accountsService._id, "First queue check");
    assert(first.queuePosition === 1 && first.activeTokensAhead === 0 &&
        first.estimatedWaitingMinutes === 0,
        "First token did not get position 1 with a zero wait");

    const second = await createToken(baseUrl, studentJwt, accountsService._id, "Second queue check");
    assert(second.queuePosition === 2 && second.activeTokensAhead === 1 &&
        second.estimatedWaitingMinutes === 10,
        "Second token did not get position 2 with a 10-minute wait");

    const third = await createToken(baseUrl, studentJwt, accountsService._id, "Third queue check");
    assert(third.queuePosition === 3 && third.activeTokensAhead === 2 &&
        third.estimatedWaitingMinutes === 20,
        "Multiple waiting tokens did not calculate correctly");

    const servingResponse = await request(
        baseUrl,
        `/tokens/${first._id}/status`,
        staffJwt,
        { method: "PATCH", body: JSON.stringify({ status: "Serving" }) }
    );
    assert(servingResponse.status === 200, "Staff could not start serving the first token");
    assert(servingResponse.body.token.queuePosition === null &&
        servingResponse.body.token.activeTokensAhead === 0 &&
        servingResponse.body.token.estimatedWaitingMinutes === 0,
    "Serving token did not follow existing queue rules");

    const secondDetails = await request(baseUrl, `/tokens/${second._id}`, studentJwt);
    assert(secondDetails.body.queuePosition === 1 &&
        secondDetails.body.activeTokensAhead === 0 &&
        secondDetails.body.estimatedWaitingMinutes === 0,
    "Waiting position did not update after serving");

    const completedResponse = await request(
        baseUrl,
        `/tokens/${first._id}/status`,
        staffJwt,
        { method: "PATCH", body: JSON.stringify({ status: "Completed" }) }
    );
    assert(completedResponse.status === 200 &&
        completedResponse.body.token.queuePosition === null &&
        completedResponse.body.token.activeTokensAhead === null &&
        completedResponse.body.token.estimatedWaitingMinutes === null,
    "Completed token retained an active estimate");

    const cancelledResponse = await request(
        baseUrl,
        `/tokens/${second._id}/cancel`,
        studentJwt,
        { method: "PATCH" }
    );
    assert(cancelledResponse.status === 200 &&
        cancelledResponse.body.token.queuePosition === null &&
        cancelledResponse.body.token.activeTokensAhead === null &&
        cancelledResponse.body.token.estimatedWaitingMinutes === null,
    "Cancelled token retained an active estimate");

    const libraryFirst = await createToken(baseUrl, studentJwt, libraryService._id, "Library queue check");
    assert(libraryFirst.queuePosition === 1 && libraryFirst.estimatedWaitingMinutes === 0,
        "Separate service queue did not start at position 1");

    const settingsResponse = await request(
        baseUrl,
        "/admin/settings",
        adminJwt,
        { method: "PATCH", body: JSON.stringify({ averageServiceTimeMinutes: 7.5 }) }
    );
    assert(settingsResponse.status === 200 &&
        settingsResponse.body.averageServiceTimeMinutes === 7.5,
    "Admin could not change average service time");

    const librarySecond = await createToken(baseUrl, studentJwt, libraryService._id, "Second library check");
    assert(librarySecond.queuePosition === 2 &&
        librarySecond.estimatedWaitingMinutes === 7.5,
    "Changed average service time was not used");

    const invalidSettings = await request(
        baseUrl,
        "/admin/settings",
        adminJwt,
        { method: "PATCH", body: JSON.stringify({ averageServiceTimeMinutes: 0 }) }
    );
    assert(invalidSettings.status === 400, "Zero average service time was accepted");

    const invalidId = await request(baseUrl, "/tokens/not-an-id", studentJwt);
    assert(invalidId.status === 400, "Invalid token ID did not return HTTP 400");

    const unauthorized = await request(baseUrl, `/tokens/${third._id}`, outsiderJwt);
    assert(unauthorized.status === 403, "Another student accessed private token details");

    const thirdDetails = await request(baseUrl, `/tokens/${third._id}`, studentJwt);
    assert(thirdDetails.status === 200 &&
        thirdDetails.body.queuePosition === 1 &&
        thirdDetails.body.estimatedWaitingMinutes === 0,
    "Queue position did not update after cancellation");

    await request(baseUrl, `/tokens/${third._id}/cancel`, studentJwt, { method: "PATCH" });
    await request(baseUrl, `/tokens/${libraryFirst._id}/cancel`, studentJwt, { method: "PATCH" });
    await request(baseUrl, `/tokens/${librarySecond._id}/cancel`, studentJwt, { method: "PATCH" });

    const finalTokens = await request(baseUrl, "/tokens/my", studentJwt);
    assert(finalTokens.status === 200 &&
        finalTokens.body.every((token) => !["Waiting", "Serving"].includes(token.status)),
    "No-active-tokens check found active tokens");

    console.log("Queue calculation integration checks passed");
};

run().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
}).finally(async () => {
    if (server?.listening) {
        await new Promise((resolve) => server.close(resolve));
    }
    if (createdTokenIds.length) await Token.deleteMany({ _id: { $in: createdTokenIds } });
    if (createdServiceIds.length) await Service.deleteMany({ _id: { $in: createdServiceIds } });
    if (createdUserIds.length) await User.deleteMany({ _id: { $in: createdUserIds } });
    if (originalSettings) {
        await Settings.findOneAndUpdate(
            { key: "queueflow" },
            { $set: { averageServiceTimeMinutes: originalSettings.averageServiceTimeMinutes } },
            { upsert: true, runValidators: true }
        );
    } else {
        await Settings.deleteOne({ key: "queueflow" });
    }
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
});

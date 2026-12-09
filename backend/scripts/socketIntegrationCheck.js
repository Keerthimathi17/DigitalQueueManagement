const crypto = require("crypto");
const http = require("http");
const path = require("path");
const dotenv = require("dotenv");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const { io: createClient } = require("socket.io-client");

dotenv.config({ path: path.resolve(__dirname, "..", ".env") });

const app = require("../server");
const connectDB = require("../config/db");
const Service = require("../models/Service");
const Token = require("../models/Token");
const User = require("../models/User");
const { configureSocket } = require("../socket");

const users = [];
const tokens = [];
let serviceId;
let httpServer;
let ioServer;
const clients = [];

const createUser = async (role, suffix) => {
    const user = await User.create({
        name: `Socket Check ${role}`,
        email: `socket-${role}-${suffix}@example.invalid`,
        password: `Qf-${crypto.randomBytes(16).toString("hex")}!`,
        role,
        department: role === "staff" ? "Accounts" : "",
        registerNumber: role === "student" ? `QFS${suffix}` : undefined
    });
    users.push(user._id);
    return user;
};

const connectClient = (url, token) => {
    const client = createClient(url, {
        auth: token ? { token } : {},
        reconnection: false,
        timeout: 5000,
        transports: ["websocket"]
    });
    clients.push(client);
    return new Promise((resolve, reject) => {
        client.once("connect", () => resolve(client));
        client.once("connect_error", reject);
        client.connect();
    });
};

const expectRejectedConnection = (url, token) => {
    const client = createClient(url, {
        auth: token ? { token } : {},
        reconnection: false,
        timeout: 5000,
        transports: ["websocket"]
    });
    clients.push(client);
    return new Promise((resolve, reject) => {
        client.once("connect_error", () => resolve());
        client.once("connect", () => reject(new Error("Unauthenticated socket connected")));
        client.connect();
    });
};

const waitForEvent = (client, eventName) => new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Timed out waiting for ${eventName}`)), 5000);
    client.once(eventName, (payload) => {
        clearTimeout(timer);
        resolve(payload);
    });
});

const request = async (baseUrl, route, token, options = {}) => {
    const response = await fetch(`${baseUrl}${route}`, {
        ...options,
        headers: {
            Authorization: `Bearer ${token}`,
            ...(options.body ? { "Content-Type": "application/json" } : {})
        }
    });
    return { response, body: await response.json() };
};

const assert = (condition, message) => {
    if (!condition) throw new Error(message);
};

const run = async () => {
    if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
        throw new Error("MONGO_URI and JWT_SECRET are required to run socket integration checks");
    }

    await connectDB();
    const suffix = crypto.randomBytes(6).toString("hex");
    const student = await createUser("student", suffix);
    const outsider = await createUser("student", `${suffix}-outsider`);
    const staff = await createUser("staff", suffix);
    const admin = await createUser("admin", suffix);
    const service = await Service.create({
        name: `Socket Check ${suffix}`,
        department: "Accounts",
        assignedStaff: [staff._id]
    });
    serviceId = service._id;
    staff.assignedServices = [service._id];
    await staff.save();

    httpServer = http.createServer(app);
    ioServer = configureSocket(httpServer, app, ["http://localhost:5173"]);
    await new Promise((resolve, reject) => {
        httpServer.once("error", reject);
        httpServer.listen(0, "127.0.0.1", resolve);
    });
    const address = httpServer.address();
    const socketUrl = `http://127.0.0.1:${address.port}`;
    const baseUrl = `${socketUrl}/api`;
    const sign = (user) => jwt.sign(
        { id: String(user._id), role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: "5m" }
    );
    const studentJwt = sign(student);
    const outsiderJwt = sign(outsider);
    const staffJwt = sign(staff);
    const adminJwt = sign(admin);

    await expectRejectedConnection(socketUrl);
    await expectRejectedConnection(socketUrl, "invalid-token");

    const [studentSocket, outsiderSocket, staffSocket, adminSocket] = await Promise.all([
        connectClient(socketUrl, studentJwt),
        connectClient(socketUrl, outsiderJwt),
        connectClient(socketUrl, staffJwt),
        connectClient(socketUrl, adminJwt)
    ]);

    outsiderSocket.emit("join-room", { room: `service:${serviceId}` });
    let outsiderReceivedNewToken = false;
    let adminQueueUpdates = 0;
    outsiderSocket.on("new-token", () => {
        outsiderReceivedNewToken = true;
    });
    adminSocket.on("queue-updated", () => {
        adminQueueUpdates += 1;
    });
    const visitDate = new Date().toISOString().slice(0, 10);
    const newTokenEvents = [
        waitForEvent(studentSocket, "new-token"),
        waitForEvent(staffSocket, "new-token"),
        waitForEvent(adminSocket, "new-token")
    ];
    const createResponse = await request(baseUrl, "/tokens", studentJwt, {
        method: "POST",
        body: JSON.stringify({
            serviceId: String(service._id),
            purpose: "Socket integration test",
            visitDate
        })
    });
    assert(createResponse.response.status === 201, "Token creation REST endpoint failed");
    tokens.push(createResponse.body.token._id);
    const createEvents = await Promise.all(newTokenEvents);
    assert(createEvents.every((event) => event.serviceId === String(service._id)),
        "New-token event was not delivered to the authorized rooms");
    assert(!outsiderReceivedNewToken, "Student without service access received a token event");
    assert(Object.keys(createEvents[0]).sort().join(",") === "serviceId,status,visitDate",
        "Socket event included unexpected token or user details");

    const unauthorizedCancel = await request(
        baseUrl,
        `/tokens/${createResponse.body.token._id}/cancel`,
        outsiderJwt,
        { method: "PATCH" }
    );
    assert(unauthorizedCancel.response.status === 403, "Student cancelled another student's token");

    const statusEvents = [
        waitForEvent(studentSocket, "token-status-updated"),
        waitForEvent(staffSocket, "token-status-updated"),
        waitForEvent(adminSocket, "token-status-updated"),
        waitForEvent(adminSocket, "queue-updated")
    ];
    const statusResponse = await request(
        baseUrl,
        `/tokens/${createResponse.body.token._id}/status`,
        staffJwt,
        { method: "PATCH", body: JSON.stringify({ status: "Serving" }) }
    );
    assert(statusResponse.response.status === 200, "Staff token status REST endpoint failed");
    await Promise.all(statusEvents);

    const cancelledEvents = [
        waitForEvent(studentSocket, "token-cancelled"),
        waitForEvent(staffSocket, "token-cancelled"),
        waitForEvent(adminSocket, "token-cancelled"),
        waitForEvent(studentSocket, "queue-updated")
    ];
    const cancelResponse = await request(
        baseUrl,
        `/tokens/${createResponse.body.token._id}/cancel`,
        studentJwt,
        { method: "PATCH" }
    );
    assert(cancelResponse.response.status === 200, "Student token cancellation REST endpoint failed");
    await Promise.all(cancelledEvents);

    const serviceQueueEvent = waitForEvent(adminSocket, "queue-updated");
    const serviceResponse = await request(baseUrl, `/services/${service._id}`, adminJwt, {
        method: "PATCH",
        body: JSON.stringify({ isActive: false })
    });
    assert(serviceResponse.response.status === 200, "Service queue update REST endpoint failed");
    const serviceQueuePayload = await serviceQueueEvent;
    assert(serviceQueuePayload.serviceId === String(service._id) && serviceQueuePayload.isActive === false,
        "Service queue update was not delivered to admin");

    const persistedToken = await Token.findById(createResponse.body.token._id).select("status");
    assert(persistedToken?.status === "Cancelled", "Token status was not persisted to MongoDB");
    await new Promise((resolve) => setTimeout(resolve, 25));
    assert(adminQueueUpdates === 4, "Queue updates were duplicated or missing");
    console.log("Socket integration checks passed");
};

run().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
}).finally(async () => {
    clients.forEach((client) => client.disconnect());
    if (ioServer) {
        await new Promise((resolve) => ioServer.close(resolve));
    } else if (httpServer?.listening) {
        await new Promise((resolve) => httpServer.close(resolve));
    }
    if (tokens.length) await Token.deleteMany({ _id: { $in: tokens } });
    if (serviceId) await Service.deleteOne({ _id: serviceId });
    if (users.length) await User.deleteMany({ _id: { $in: users } });
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
});

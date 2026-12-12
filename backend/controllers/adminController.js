const User = require("../models/User");
const Token = require("../models/Token");
const Service = require("../models/Service");
const asyncHandler = require("../utils/asyncHandler");
const { isValidObjectId } = require("../utils/validate");
const { getSettings } = require("../services/queueService");
const publishQueueEvents = require("../utils/queueEvents");

exports.getDashboard = asyncHandler(async (req, res) => {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const [totalStudents, totalStaff, activeServices, waitingTokens, todayTokens, tokenCounts, queueTokens, todayCompleted, recentTokens] = await Promise.all([
        User.countDocuments({ role: "student", isActive: true }),
        User.countDocuments({ role: "staff", isActive: true }),
        Service.countDocuments({ isActive: true }),
        Token.countDocuments({ status: "Waiting" }),
        Token.countDocuments({ createdAt: { $gte: startOfDay } }),
        Token.aggregate([
            { $group: { _id: "$status", count: { $sum: 1 } } }
        ]),
        Token.find({ status: { $in: ["Waiting", "Serving"] } })
            .populate("service", "name department isActive")
            .sort({ createdAt: 1 }),
        Token.countDocuments({ status: "Completed", updatedAt: { $gte: startOfDay } }),
        Token.find().populate("user", "name").populate("service", "name department").sort({ createdAt: -1 }).limit(5)
    ]);
    const services = await Service.find().select("name department isActive").sort({ department: 1, name: 1 });
    const queueOverview = services.map((service) => {
        const serviceTokens = queueTokens.filter((token) => String(token.service?._id) === String(service._id));
        return {
            id: service._id,
            department: service.department,
            service: service.name,
            waiting: serviceTokens.filter((token) => token.status === "Waiting").length,
            serving: serviceTokens.find((token) => token.status === "Serving")?.tokenNumber || "—",
            status: service.isActive ? "Active" : "Paused"
        };
    });

    res.status(200).json({
        totalStudents,
        totalStaff,
        activeServices,
        waitingTokens,
        todayTokens,
        todayCompleted,
        queueOverview,
        recentTokens,
        tokenCounts: tokenCounts.reduce((counts, item) => {
            counts[item._id] = item.count;
            return counts;
        }, {})
    });
});

exports.getUsersByRole = (role) => asyncHandler(async (req, res) => {
    const users = await User.find({ role }).select("-password").sort({ createdAt: -1 });
    res.status(200).json(users);
});

const validateAssignedServices = async (assignedServices) => {
    if (assignedServices === undefined) return;
    if (!Array.isArray(assignedServices) || assignedServices.some((id) => !isValidObjectId(id))) {
        const error = new Error("assignedServices must be an array of valid service IDs");
        error.statusCode = 400;
        throw error;
    }
    const count = await Service.countDocuments({
        _id: { $in: assignedServices },
        isActive: true
    });
    if (count !== new Set(assignedServices.map(String)).size) {
        const error = new Error("Every assigned service must exist and be active");
        error.statusCode = 400;
        throw error;
    }
};

exports.createUser = (role) => asyncHandler(async (req, res) => {
    const body = req.body || {};
    const rawName = body.name || body.fullName;
    const name = typeof rawName === "string" ? rawName.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = body.password;
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        typeof password !== "string" || password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
        const error = new Error("Name, valid email and a password of 8-72 characters/bytes are required");
        error.statusCode = 400;
        throw error;
    }
    if (role === "student" && !String(body.registerNumber || "").trim()) {
        const error = new Error("Register number is required for student accounts");
        error.statusCode = 400;
        throw error;
    }
    if (role === "staff" && !["Accounts", "Examination Cell", "Library", "Administration"].includes(body.department)) {
        const error = new Error("A valid staff department is required");
        error.statusCode = 400;
        throw error;
    }
    await validateAssignedServices(body.assignedServices);
    const user = await User.create({
        name,
        email,
        password,
        role,
        department: body.department ? String(body.department).trim() : "",
        registerNumber: body.registerNumber ? String(body.registerNumber).trim() : undefined,
        phone: body.phone ? String(body.phone).trim() : "",
        year: body.year ? String(body.year) : "",
        assignedServices: Array.isArray(body.assignedServices) ? body.assignedServices : []
    });
    res.status(201).json({ message: `${role} account created successfully`, user });
});

exports.updateUser = asyncHandler(async (req, res) => {
    if (!isValidObjectId(req.params.id)) {
        const error = new Error("Invalid resource ID");
        error.statusCode = 400;
        throw error;
    }

    const body = req.body || {};
    const allowed = ["name", "email", "department", "registerNumber", "phone", "year", "assignedServices", "isActive"];
    const update = {};
    for (const key of allowed) {
        if (Object.prototype.hasOwnProperty.call(body, key)) update[key] = body[key];
    }
    if (update.email) update.email = String(update.email).trim().toLowerCase();
    await validateAssignedServices(update.assignedServices);
    if (update.isActive !== undefined && typeof update.isActive !== "boolean") {
        const error = new Error("isActive must be a boolean");
        error.statusCode = 400;
        throw error;
    }

    const user = await User.findByIdAndUpdate(req.params.id, update, {
        new: true,
        runValidators: true,
        context: "query"
    }).select("-password");

    if (!user) {
        const error = new Error("User not found");
        error.statusCode = 404;
        throw error;
    }
    res.status(200).json({ message: "User updated successfully", user });
});

exports.deleteUser = asyncHandler(async (req, res) => {
    if (!isValidObjectId(req.params.id)) {
        const error = new Error("Invalid resource ID");
        error.statusCode = 400;
        throw error;
    }
    const user = await User.findById(req.params.id);
    if (!user) {
        const error = new Error("User not found");
        error.statusCode = 404;
        throw error;
    }
    if (user.role === "admin") {
        const error = new Error("Administrator accounts cannot be deleted through this endpoint");
        error.statusCode = 403;
        throw error;
    }
    user.isActive = false;
    await user.save();
    res.status(200).json({ message: "User account deactivated successfully" });
});

exports.getSettings = asyncHandler(async (req, res) => {
    const settings = await getSettings();
    res.status(200).json({
        averageServiceTimeMinutes: settings.averageServiceTimeMinutes
    });
});

exports.updateSettings = asyncHandler(async (req, res) => {
    const value = req.body?.averageServiceTimeMinutes;
    if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
        const error = new Error("Average service time must be a positive number");
        error.statusCode = 400;
        throw error;
    }

    const settings = await getSettings();
    settings.averageServiceTimeMinutes = value;
    await settings.save();
    publishQueueEvents.publishSettingsUpdate(req);
    res.status(200).json({
        message: "Queue settings updated successfully",
        averageServiceTimeMinutes: settings.averageServiceTimeMinutes
    });
});

const crypto = require("crypto");
const Token = require("../models/Token");
const Service = require("../models/Service");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const { isValidObjectId } = require("../utils/validate");
const publishQueueEvents = require("../utils/queueEvents");

const allowedStatuses = ["Waiting", "Serving", "Completed", "Cancelled"];

const generateTokenNumber = (service, visitDate) => {
    const serviceId = String(service._id).slice(-6).toUpperCase();
    const date = visitDate.toISOString().slice(0, 10).replace(/-/g, "");
    return `QF-${serviceId}-${date}-${crypto.randomBytes(6).toString("hex").toUpperCase()}`;
};

const isStaffPermittedForToken = async (staffId, token) => {
    const staff = await User.findById(staffId).select("department assignedServices");
    const permittedByDepartment = staff?.department && token.department === staff.department;
    const serviceId = token.service?._id || token.service;
    const permittedByAssignment = staff?.assignedServices?.some((id) => String(id) === String(serviceId));
    if (permittedByDepartment || permittedByAssignment) return true;

    const service = await Service.findById(serviceId).select("assignedStaff");
    return service?.assignedStaff?.some((id) => String(id) === String(staffId)) || false;
};

const withQueuePosition = async (token) => {
    const item = token.toObject();
    if (item.status === "Waiting") {
        item.queuePosition = await Token.countDocuments({
            service: item.service._id || item.service,
            visitDate: item.visitDate,
            status: "Waiting",
            $or: [
                { createdAt: { $lt: item.createdAt } },
                { createdAt: item.createdAt, _id: { $lt: item._id } }
            ]
        }) + 1;
    } else {
        item.queuePosition = null;
    }
    return item;
};

exports.createToken = asyncHandler(async (req, res) => {
    const body = req.body || {};
    const serviceId = body.serviceId || body.service;
    const purpose = typeof body.purpose === "string" ? body.purpose.trim() : "";
    const visitDate = body.visitDate;

    if (!serviceId || !purpose || !visitDate) {
        const error = new Error("Service, purpose and visit date are required");
        error.statusCode = 400;
        throw error;
    }
    if (!isValidObjectId(serviceId)) {
        const error = new Error("Invalid service ID");
        error.statusCode = 400;
        throw error;
    }

    const service = await Service.findOne({ _id: serviceId, isActive: true });
    if (!service) {
        const error = new Error("Service not available");
        error.statusCode = 404;
        throw error;
    }

    if (typeof visitDate !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(visitDate)) {
        const error = new Error("Invalid visit date");
        error.statusCode = 400;
        throw error;
    }
    const parsedVisitDate = new Date(`${visitDate}T00:00:00.000Z`);
    if (Number.isNaN(parsedVisitDate.getTime()) || parsedVisitDate.toISOString().slice(0, 10) !== visitDate ||
        parsedVisitDate < new Date(new Date().toISOString().slice(0, 10) + "T00:00:00.000Z")) {
        const error = new Error("Visit date must be a valid date today or later");
        error.statusCode = 400;
        throw error;
    }

    let token;
    for (let attempt = 0; attempt < 5; attempt += 1) {
        try {
            token = await Token.create({
                tokenNumber: generateTokenNumber(service, parsedVisitDate),
                user: req.user.id,
                service: service._id,
                department: service.department,
                purpose,
                visitDate: parsedVisitDate
            });
            break;
        } catch (error) {
            if (error.code !== 11000 || attempt === 4) throw error;
        }
    }

    await token.populate("service", "name department");
    await token.populate("user", "name email role");
    publishQueueEvents(req, token, ["new-token"]);
    res.status(201).json({
        message: "Token generated successfully",
        token: await withQueuePosition(token)
    });
});

exports.getMyTokens = asyncHandler(async (req, res) => {
    const tokens = await Token.find({ user: req.user.id })
        .populate("service", "name department")
        .populate("user", "name email role")
        .sort({ createdAt: -1 });
    res.status(200).json(await Promise.all(tokens.map(withQueuePosition)));
});

exports.getTokenById = asyncHandler(async (req, res) => {
    if (!isValidObjectId(req.params.id)) {
        const error = new Error("Invalid resource ID");
        error.statusCode = 400;
        throw error;
    }
    let token = await Token.findById(req.params.id)
        .populate("user", "name email role registerNumber department")
        .populate("service", "name department");
    if (!token) {
        const error = new Error("Token not found");
        error.statusCode = 404;
        throw error;
    }
    if (req.user.role === "student" && String(token.user._id) !== req.user.id) {
        const error = new Error("You can view only your own tokens");
        error.statusCode = 403;
        throw error;
    }
    if (req.user.role === "staff" && String(token.user._id) !== req.user.id &&
        !(await isStaffPermittedForToken(req.user.id, token))) {
        const error = new Error("Access denied for this queue");
        error.statusCode = 403;
        throw error;
    }
    if (token.status === "Waiting") {
        const queuePosition = await Token.countDocuments({
            service: token.service._id,
            visitDate: token.visitDate,
            status: "Waiting",
            $or: [
                { createdAt: { $lt: token.createdAt } },
                { createdAt: token.createdAt, _id: { $lt: token._id } }
            ]
        }) + 1;
        token = token.toObject();
        token.queuePosition = queuePosition;
    } else {
        token = token.toObject();
        token.queuePosition = null;
    }
    res.status(200).json(token);
});

exports.getAllTokens = asyncHandler(async (req, res) => {
    const filter = {};
    if (req.user.role === "staff") {
        const staff = await User.findById(req.user.id).select("department assignedServices");
        const permissions = [];
        if (staff?.department) permissions.push({ department: staff.department });
        if (staff?.assignedServices?.length) permissions.push({ service: { $in: staff.assignedServices } });
        const assignedServices = await Service.find({ assignedStaff: req.user.id }).distinct("_id");
        if (assignedServices.length) permissions.push({ service: { $in: assignedServices } });
        if (permissions.length === 0) {
            filter._id = null;
        } else if (permissions.length === 1) {
            Object.assign(filter, permissions[0]);
        } else {
            filter.$or = permissions;
        }
    }

    const tokens = await Token.find(filter)
        .populate("user", "name email role registerNumber department")
        .populate("service", "name department")
        .sort({ createdAt: -1 });
    res.status(200).json(await Promise.all(tokens.map(withQueuePosition)));
});

exports.updateTokenStatus = asyncHandler(async (req, res) => {
    if (!isValidObjectId(req.params.id)) {
        const error = new Error("Invalid resource ID");
        error.statusCode = 400;
        throw error;
    }
    const status = req.body.status;
    if (!allowedStatuses.includes(status)) {
        const error = new Error("Invalid token status");
        error.statusCode = 400;
        throw error;
    }

    const token = await Token.findById(req.params.id);
    if (!token) {
        const error = new Error("Token not found");
        error.statusCode = 404;
        throw error;
    }

    if (req.user.role === "staff" && !(await isStaffPermittedForToken(req.user.id, token))) {
        const error = new Error("Access denied for this queue");
        error.statusCode = 403;
        throw error;
    }

    const permittedTransitions = {
        Waiting: ["Serving", "Cancelled"],
        Serving: ["Completed", "Cancelled"],
        Completed: [],
        Cancelled: []
    };
    if (!permittedTransitions[token.status].includes(status)) {
        const error = new Error(`Cannot change token status from ${token.status} to ${status}`);
        error.statusCode = 409;
        throw error;
    }

    let updatedToken;
    try {
        updatedToken = await Token.findOneAndUpdate(
            { _id: token._id, status: token.status },
            { $set: { status } },
            { new: true, runValidators: true }
        ).populate("user", "name email role")
            .populate("service", "name department");
    } catch (error) {
        if (error.code !== 11000) throw error;
        const conflict = new Error("Another token is already being served for this service and date");
        conflict.statusCode = 409;
        throw conflict;
    }
    if (!updatedToken) {
        const error = new Error("Token status changed concurrently; refresh and try again");
        error.statusCode = 409;
        throw error;
    }
    publishQueueEvents(req, updatedToken, status === "Cancelled"
        ? ["token-status-updated", "token-cancelled"]
        : ["token-status-updated"]);
    res.status(200).json({ message: "Token status updated", token: updatedToken });
});

exports.cancelToken = asyncHandler(async (req, res) => {
    if (!isValidObjectId(req.params.id)) {
        const error = new Error("Invalid resource ID");
        error.statusCode = 400;
        throw error;
    }
    const token = await Token.findById(req.params.id);
    if (!token) {
        const error = new Error("Token not found");
        error.statusCode = 404;
        throw error;
    }
    if (req.user.role === "student" && String(token.user) !== req.user.id) {
        const error = new Error("You can cancel only your own tokens");
        error.statusCode = 403;
        throw error;
    }
    if (req.user.role === "staff" && String(token.user) !== req.user.id &&
        !(await isStaffPermittedForToken(req.user.id, token))) {
        const error = new Error("Access denied for this queue");
        error.statusCode = 403;
        throw error;
    }
    if (!["Waiting", "Serving"].includes(token.status)) {
        const error = new Error(`A ${token.status} token cannot be cancelled`);
        error.statusCode = 409;
        throw error;
    }
    const updatedToken = await Token.findOneAndUpdate(
        { _id: token._id, status: token.status },
        { $set: { status: "Cancelled" } },
        { new: true, runValidators: true }
    ).populate("service", "name department");
    if (!updatedToken) {
        const error = new Error("Token status changed concurrently; refresh and try again");
        error.statusCode = 409;
        throw error;
    }
    publishQueueEvents(req, updatedToken, ["token-status-updated", "token-cancelled"]);
    res.status(200).json({ message: "Token cancelled successfully", token: updatedToken });
});

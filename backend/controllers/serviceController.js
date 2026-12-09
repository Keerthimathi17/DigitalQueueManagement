const Service = require("../models/Service");
const User = require("../models/User");
const Token = require("../models/Token");
const asyncHandler = require("../utils/asyncHandler");
const { isValidObjectId } = require("../utils/validate");
const { publishServiceQueueUpdate } = require("../utils/queueEvents");

const validateAssignedStaff = async (assignedStaff) => {
    if (assignedStaff === undefined) return;
    if (!Array.isArray(assignedStaff) || assignedStaff.some((id) => !isValidObjectId(id))) {
        const error = new Error("assignedStaff must be an array of valid staff IDs");
        error.statusCode = 400;
        throw error;
    }
    const count = await User.countDocuments({
        _id: { $in: assignedStaff },
        role: "staff",
        isActive: true
    });
    if (count !== new Set(assignedStaff.map(String)).size) {
        const error = new Error("Every assigned staff account must exist and be active");
        error.statusCode = 400;
        throw error;
    }
};

exports.createService = asyncHandler(async (req, res) => {
    const { name, department, description, isActive, assignedStaff } = req.body || {};
    if (typeof name !== "string" || !name.trim() || typeof department !== "string" || !department.trim()) {
        const error = new Error("Name and department are required");
        error.statusCode = 400;
        throw error;
    }
    await validateAssignedStaff(assignedStaff);
    if (isActive !== undefined && typeof isActive !== "boolean") {
        const error = new Error("isActive must be a boolean");
        error.statusCode = 400;
        throw error;
    }
    const service = await Service.create({ name, department, description, isActive, assignedStaff });
    publishServiceQueueUpdate(req, service._id, service.isActive);
    res.status(201).json({ message: "Service created successfully", service });
});

exports.getServices = asyncHandler(async (req, res) => {
    const filter = req.query.includeInactive === "true"
        ? {}
        : { isActive: true };
    const services = await Service.find(filter).sort({ department: 1, name: 1 });
    res.status(200).json(services);
});

exports.updateService = asyncHandler(async (req, res) => {
    if (!isValidObjectId(req.params.id)) {
        const error = new Error("Invalid resource ID");
        error.statusCode = 400;
        throw error;
    }
    const allowed = ["name", "department", "description", "isActive", "assignedStaff"];
    const update = {};
    for (const key of allowed) {
        if (Object.prototype.hasOwnProperty.call(req.body || {}, key)) update[key] = req.body[key];
    }
    await validateAssignedStaff(update.assignedStaff);
    if (update.isActive !== undefined && typeof update.isActive !== "boolean") {
        const error = new Error("isActive must be a boolean");
        error.statusCode = 400;
        throw error;
    }
    const service = await Service.findByIdAndUpdate(req.params.id, update, {
        new: true,
        runValidators: true,
        context: "query"
    });
    if (!service) {
        const error = new Error("Service not found");
        error.statusCode = 404;
        throw error;
    }
    publishServiceQueueUpdate(req, service._id, service.isActive);
    res.status(200).json({ message: "Service updated successfully", service });
});

exports.deleteService = asyncHandler(async (req, res) => {
    if (!isValidObjectId(req.params.id)) {
        const error = new Error("Invalid resource ID");
        error.statusCode = 400;
        throw error;
    }
    const service = await Service.findById(req.params.id);
    if (!service) {
        const error = new Error("Service not found");
        error.statusCode = 404;
        throw error;
    }
    const hasTokens = await Token.exists({ service: service._id });
    if (hasTokens) {
        service.isActive = false;
        await service.save();
        publishServiceQueueUpdate(req, service._id, service.isActive);
        return res.status(200).json({ message: "Service deactivated because it has token history", service });
    }
    await service.deleteOne();
    publishServiceQueueUpdate(req, service._id, false);
    res.status(200).json({ message: "Service deleted successfully" });
});

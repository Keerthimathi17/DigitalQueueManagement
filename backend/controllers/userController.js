const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");

exports.register = require("./authController").register;
exports.login = require("./authController").login;
exports.logout = require("./authController").logout;

exports.getProfile = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) {
        const error = new Error("User not found");
        error.statusCode = 404;
        throw error;
    }
    res.status(200).json({ user });
});

exports.updateProfile = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.id);
    if (!user) {
        const error = new Error("User not found");
        error.statusCode = 404;
        throw error;
    }

    const body = req.body || {};
    for (const field of ["name", "department", "phone", "year"]) {
        if (Object.prototype.hasOwnProperty.call(body, field)) {
            user[field] = typeof body[field] === "string" ? body[field].trim() : body[field];
        }
    }
    await user.save();
    res.status(200).json({ message: "Profile updated successfully", user });
});

exports.changePassword = asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body || {};
    if (typeof currentPassword !== "string" || typeof newPassword !== "string" ||
        newPassword.length < 8 || Buffer.byteLength(newPassword, "utf8") > 72) {
        const error = new Error("Current password and a new password of 8-72 characters/bytes are required");
        error.statusCode = 400;
        throw error;
    }
    const user = await User.findById(req.user.id).select("+password");
    if (!user || !(await user.comparePassword(currentPassword))) {
        const error = new Error("Current password is incorrect");
        error.statusCode = 400;
        throw error;
    }
    user.password = newPassword;
    await user.save();
    res.status(200).json({ message: "Password updated successfully" });
});

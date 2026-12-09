
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");

exports.getStudents = asyncHandler(async (req, res) => {
    const students = await User.find({ role: "student" }).select("-password").sort({ createdAt: -1 });
    res.status(200).json(students);
});

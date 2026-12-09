
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");

exports.getStaff = asyncHandler(async (req, res) => {
    const staff = await User.find({ role: "staff" }).select("-password").sort({ createdAt: -1 });
    res.status(200).json(staff);
});

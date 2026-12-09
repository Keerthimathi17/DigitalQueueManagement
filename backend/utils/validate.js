const mongoose = require("mongoose");

exports.isValidObjectId = (value) =>
    typeof value === "string" && mongoose.Types.ObjectId.isValid(value);

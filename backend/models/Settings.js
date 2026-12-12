const mongoose = require("mongoose");

const settingsSchema = new mongoose.Schema({
    key: {
        type: String,
        required: true,
        unique: true,
        immutable: true
    },
    averageServiceTimeMinutes: {
        type: Number,
        required: true,
        default: 10,
        validate: {
            validator: (value) => Number.isFinite(value) && value > 0,
            message: "Average service time must be positive"
        }
    }
}, { timestamps: true });

module.exports = mongoose.model("Settings", settingsSchema);


const mongoose = require("mongoose");

const serviceSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100
    },
    department: {
        type: String,
        required: true,
        enum: ["Accounts", "Examination Cell", "Library", "Administration"],
        trim: true
    },
    description: {
        type: String,
        trim: true,
        maxlength: 500,
        default: ""
    },
    isActive: {
        type: Boolean,
        default: true
    },
    assignedStaff: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }]
}, { timestamps: true });

serviceSchema.index({ name: 1, department: 1 }, { unique: true });

module.exports = mongoose.model("Service", serviceSchema);

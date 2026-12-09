
const mongoose = require("mongoose");

const tokenSchema = new mongoose.Schema({
    tokenNumber: {
        type: String,
        required: true,
        unique: true,
        immutable: true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    service: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Service",
        required: true
    },
    department: {
        type: String,
        required: true
    },
    purpose: {
        type: String,
        required: true,
        trim: true,
        minlength: 3,
        maxlength: 300
    },
    visitDate: {
        type: Date,
        required: true
    },
    status: {
        type: String,
        enum: ["Waiting", "Serving", "Completed", "Cancelled"],
        default: "Waiting"
    }
}, { timestamps: true });

tokenSchema.index({ service: 1, visitDate: 1 });
tokenSchema.index(
    { service: 1, visitDate: 1, status: 1 },
    { unique: true, partialFilterExpression: { status: "Serving" } }
);
tokenSchema.index({ service: 1, visitDate: 1, status: 1, createdAt: 1, _id: 1 });

module.exports = mongoose.model("Token", tokenSchema);

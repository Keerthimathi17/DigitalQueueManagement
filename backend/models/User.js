
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        maxlength: 254,
        match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    },
    password: {
        type: String,
        required: true,
        select: false,
        minlength: 8,
        maxlength: 72
    },
    role: {
        type: String,
        enum: ["student", "staff", "admin"],
        required: true
    },
    isActive: {
        type: Boolean,
        default: true
    },
    registerNumber: {
        type: String,
        trim: true,
        default: undefined,
        unique: true,
        sparse: true
    },
    department: {
        type: String,
        trim: true,
        default: ""
    },
    year: {
        type: String,
        enum: ["1", "2", "3", "4", ""],
        default: ""
    },
    phone: {
        type: String,
        trim: true,
        default: ""
    },
    assignedServices: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Service"
    }]
}, { timestamps: true });

userSchema.pre("save", async function(next) {
    if (!this.isModified("password")) {
        return next();
    }
    this.password = await bcrypt.hash(this.password, 12);
    next();
});

userSchema.methods.comparePassword = function(password) {
    return bcrypt.compare(password, this.password);
};

userSchema.set("toJSON", {
    transform: (document, returned) => {
        delete returned.password;
        delete returned.__v;
        return returned;
    }
});

module.exports = mongoose.models.User || mongoose.model("User", userSchema);

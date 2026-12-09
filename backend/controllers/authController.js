const jwt = require("jsonwebtoken");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");

const sendAuthResponse = (res, user, statusCode = 200) => {
    if (!process.env.JWT_SECRET) {
        const error = new Error("Authentication is not configured");
        error.statusCode = 500;
        throw error;
    }

    const token = jwt.sign(
        { id: String(user._id), role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
    );

    res.cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
        maxAge: 24 * 60 * 60 * 1000,
        path: "/"
    });

    return res.status(statusCode).json({
        message: statusCode === 201 ? "Registration successful" : "Login successful",
        token,
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            registerNumber: user.registerNumber,
            department: user.department
        }
    });
};

const validatePassword = (password) => {
    if (typeof password !== "string" || password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
        const error = new Error("Password must be at least 8 characters and no more than 72 bytes");
        error.statusCode = 400;
        throw error;
    }
};

exports.register = asyncHandler(async (req, res) => {
    const body = req.body || {};
    const role = String(body.role || "").toLowerCase();
    if (!["student", "staff"].includes(role)) {
        const error = new Error("Public registration is allowed only for student and staff roles");
        error.statusCode = 403;
        throw error;
    }

    const rawName = body.name || body.fullName;
    const rawEmail = body.email;
    const name = typeof rawName === "string" ? rawName.trim() : "";
    const email = typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : "";
    const password = body.password;

    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        const error = new Error("Name and a valid email are required");
        error.statusCode = 400;
        throw error;
    }
    if (role === "student" && !String(body.registerNumber || "").trim()) {
        const error = new Error("Register number is required for student registration");
        error.statusCode = 400;
        throw error;
    }
    if (role === "staff" && !["Accounts", "Examination Cell", "Library", "Administration"].includes(body.department)) {
        const error = new Error("A valid staff department is required");
        error.statusCode = 400;
        throw error;
    }
    validatePassword(password);

    const existingUser = await User.findOne({ email });
    if (existingUser) {
        const error = new Error("Email already registered");
        error.statusCode = 409;
        throw error;
    }

    if (role === "student" && body.registerNumber) {
        const registerNumber = String(body.registerNumber).trim();
        if (await User.findOne({ registerNumber })) {
            const error = new Error("Register number already registered");
            error.statusCode = 409;
            throw error;
        }
    }

    const user = await User.create({
        name,
        email,
        password,
        role,
        registerNumber: body.registerNumber ? String(body.registerNumber).trim() : undefined,
        department: body.department ? String(body.department).trim() : "",
        year: body.year ? String(body.year) : "",
        phone: body.phone ? String(body.phone).trim() : ""
    });

    sendAuthResponse(res, user, 201);
});

exports.login = asyncHandler(async (req, res) => {
    const body = req.body || {};
    const identifier = typeof body.email === "string" ? body.email.trim() : "";
    const password = body.password;
    const role = body.role ? String(body.role).toLowerCase() : null;

    if (!identifier || typeof password !== "string") {
        const error = new Error("Email and password are required");
        error.statusCode = 400;
        throw error;
    }

    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier);
    const userQuery = isEmail
        ? { email: identifier.toLowerCase() }
        : role && ["student", "staff"].includes(role)
        ? { registerNumber: identifier }
        : { email: identifier.toLowerCase() };
    const user = await User.findOne(userQuery).select("+password");
    if (!user || !user.isActive || (role && user.role !== role) || !(await user.comparePassword(password))) {
        const error = new Error("Invalid email, password or role");
        error.statusCode = 401;
        throw error;
    }

    sendAuthResponse(res, user);
});

exports.logout = (req, res) => {
    res.clearCookie("token", { path: "/" });
    res.status(200).json({ message: "Logout successful" });
};

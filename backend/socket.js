const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const Service = require("./models/Service");
const Token = require("./models/Token");
const User = require("./models/User");

const userRoom = (userId) => `user:${userId}`;
const serviceRoom = (serviceId) => `service:${serviceId}`;
const adminRoom = "role:admin";
const staffRoom = "role:staff";

const configureSocket = (httpServer, app, allowedOrigins) => {
    const io = new Server(httpServer, {
        cors: {
            origin(origin, callback) {
                if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
                return callback(new Error("Origin is not allowed by CORS"));
            },
            credentials: true
        }
    });

    io.use(async (socket, next) => {
        const token = socket.handshake.auth?.token;
        if (typeof token !== "string" || !process.env.JWT_SECRET) {
            return next(new Error("Authentication required"));
        }

        let decoded;
        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET);
        } catch {
            return next(new Error("Invalid or expired token"));
        }

        if (!decoded || typeof decoded !== "object" || !decoded.id ||
            !["student", "staff", "admin"].includes(decoded.role)) {
            return next(new Error("Invalid or expired token"));
        }

        try {
            const user = await User.findById(decoded.id)
                .select("role isActive department assignedServices");
            if (!user || !user.isActive || user.role !== decoded.role) {
                return next(new Error("Account is unavailable"));
            }

            socket.data.user = { id: String(user._id), role: user.role };
            if (user.role === "staff") {
                const accessRules = [];
                if (user.department) accessRules.push({ department: user.department });
                if (user.assignedServices.length) {
                    accessRules.push({ _id: { $in: user.assignedServices } });
                }
                accessRules.push({ assignedStaff: user._id });
                socket.data.serviceIds = await Service.find({ $or: accessRules }).distinct("_id");
            } else if (user.role === "student") {
                socket.data.serviceIds = await Token.distinct("service", { user: user._id });
            }
            return next();
        } catch (error) {
            console.error("Unable to authenticate socket connection:", error.message);
            return next(new Error("Unable to authenticate socket connection"));
        }
    });

    io.on("connection", (socket) => {
        const { id, role } = socket.data.user;
        const personalRoom = userRoom(id);
        socket.join(personalRoom);
        if (role === "admin") {
            socket.join(adminRoom);
        } else if (role === "staff") {
            socket.join(staffRoom);
        }
        for (const serviceId of socket.data.serviceIds || []) socket.join(serviceRoom(serviceId));
        if (role === "staff") {
            io.to(adminRoom).emit("staff-connected", { userId: id, connected: true });
        }

        socket.on("disconnect", async () => {
            if (role !== "staff") return;
            try {
                const remainingSockets = await io.in(personalRoom).fetchSockets();
                if (remainingSockets.length === 0) {
                    io.to(adminRoom).emit("staff-connected", { userId: id, connected: false });
                }
            } catch (error) {
                console.error("Unable to update staff socket presence:", error.message);
            }
        });
    });

    app.set("io", io);
    return io;
};

module.exports = { configureSocket, adminRoom, serviceRoom, userRoom };

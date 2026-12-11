const path = require("path");
const http = require("http");
const express = require("express");
const dotenv = require("dotenv");

const envPath = path.resolve(__dirname, ".env");
const dotenvResult = dotenv.config({ path: envPath });

if (dotenvResult.error && dotenvResult.error.code !== "ENOENT") {
    console.error(`Unable to load backend environment file: ${envPath}`);
    process.exit(1);
}

const cors = require("cors");
const cookieParser = require("cookie-parser");
const connectDB = require("./config/db");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");
const { configureSocket } = require("./socket");

const app = express();
const allowedOrigins = (process.env.CLIENT_URLS || process.env.CLIENT_URL || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

app.use(cors({
    origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
        const error = new Error("Origin is not allowed by CORS");
        error.statusCode = 403;
        return callback(error);
    },
    credentials: true
}));
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

app.use("/api/user", require("./routes/userRoutes"));
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/students", require("./routes/studentRoutes"));
app.use("/api/staff", require("./routes/staffRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));
app.use("/api/tokens", require("./routes/tokenRoutes"));
app.use("/api/services", require("./routes/serviceRoutes"));

app.get("/health", (req, res) => {
    res.status(200).json({ status: "ok" });
});

app.get("/", (req, res) => {
    res.status(200).json({ message: "QueueFlow Backend is running", status: "success" });
});

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();
    const server = http.createServer(app);
    configureSocket(server, app, allowedOrigins);
    return server.listen(PORT, () => {
        console.log(`QueueFlow server running on port ${PORT}`);
    });
};

if (require.main === module) {
    startServer().catch((error) => {
        console.error("Unable to start QueueFlow:", error.message);
        process.exit(1);
    });
}

module.exports = app;

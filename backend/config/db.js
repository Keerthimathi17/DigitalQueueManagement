const mongoose = require("mongoose");

const connectDB = async () => {
    const mongoUri = process.env.MONGO_URI;
    if (!mongoUri || !mongoUri.trim()) {
        throw new Error("MONGO_URI is not configured");
    }
    await mongoose.connect(mongoUri, { dbName: "QueueFlowDB" });
    console.log("MongoDB connected successfully");
};

module.exports = connectDB;

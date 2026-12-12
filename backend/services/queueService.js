const Settings = require("../models/Settings");
const Token = require("../models/Token");

const SETTINGS_KEY = "queueflow";

const getSettings = async () => Settings.findOneAndUpdate(
    { key: SETTINGS_KEY },
    { $setOnInsert: { averageServiceTimeMinutes: 10 } },
    {
        upsert: true,
        new: true,
        runValidators: true,
        setDefaultsOnInsert: true
    }
);

const getQueueDetails = async (token) => {
    const item = token.toObject();
    const settings = await getSettings();
    const averageServiceTimeMinutes = settings.averageServiceTimeMinutes;

    if (!Number.isFinite(averageServiceTimeMinutes) || averageServiceTimeMinutes <= 0) {
        const error = new Error("Average service time is not configured");
        error.statusCode = 503;
        throw error;
    }

    let queuePosition = null;
    let activeTokensAhead = null;
    let estimatedWaitingMinutes = null;

    if (item.status === "Waiting") {
        activeTokensAhead = await Token.countDocuments({
            service: item.service._id || item.service,
            visitDate: item.visitDate,
            status: "Waiting",
            $or: [
                { createdAt: { $lt: item.createdAt } },
                { createdAt: item.createdAt, _id: { $lt: item._id } }
            ]
        });
        queuePosition = activeTokensAhead + 1;
        estimatedWaitingMinutes = activeTokensAhead * averageServiceTimeMinutes;
    } else if (item.status === "Serving") {
        activeTokensAhead = 0;
        estimatedWaitingMinutes = 0;
    }

    return {
        queuePosition,
        activeTokensAhead,
        estimatedWaitingMinutes,
        averageServiceTimeMinutes
    };
};

const withQueueDetails = async (token) => {
    const item = token.toObject();
    return {
        ...item,
        ...(await getQueueDetails(token))
    };
};

module.exports = {
    getSettings,
    getQueueDetails,
    withQueueDetails
};

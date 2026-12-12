const { adminRoom, serviceRoom, userRoom } = require("../socket");

const publishQueueEvents = (req, token, eventNames) => {
    const io = req.app.get("io");
    if (!io) return;

    const serviceId = String(token.service?._id || token.service);
    const studentId = String(token.user?._id || token.user);
    const visitDate = new Date(token.visitDate).toISOString().slice(0, 10);
    const payload = { serviceId, visitDate, status: token.status };
    const rooms = [adminRoom, serviceRoom(serviceId), userRoom(studentId)];

    if (req.user.role === "student") {
        io.in(userRoom(studentId)).socketsJoin(serviceRoom(serviceId));
    }

    eventNames.forEach((eventName) => io.to(rooms).emit(eventName, payload));
    io.to(rooms).emit("queue-updated", payload);
};

publishQueueEvents.publishServiceQueueUpdate = (req, serviceId, isActive) => {
    const io = req.app.get("io");
    if (!io) return;

    io.to([adminRoom, serviceRoom(serviceId)]).emit("queue-updated", {
        serviceId: String(serviceId),
        isActive
    });
};

publishQueueEvents.publishSettingsUpdate = (req) => {
    const io = req.app.get("io");
    if (!io) return;

    io.emit("queue-updated", { settingsUpdated: true });
};

module.exports = publishQueueEvents;

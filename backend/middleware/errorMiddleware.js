exports.notFound = (req, res, next) => {
    res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
};

exports.errorHandler = (error, req, res, next) => {
    if (res.headersSent) {
        return next(error);
    }

    if (error.name === "CastError") {
        return res.status(400).json({ message: "Invalid resource ID" });
    }

    if (error.name === "ValidationError") {
        return res.status(400).json({
            message: "Validation failed",
            errors: Object.values(error.errors).map((item) => item.message)
        });
    }

    if (error.code === 11000) {
        const field = Object.keys(error.keyPattern || error.keyValue || {})[0] || "field";
        return res.status(409).json({ message: `${field} already exists` });
    }

    const statusCode = error.statusCode || 500;
    return res.status(statusCode).json({
        message: statusCode === 500 ? "Internal server error" : error.message
    });
};

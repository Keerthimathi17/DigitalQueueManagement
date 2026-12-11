const DEFAULT_ALLOWED_ORIGINS = [
    "https://digital-queue-management-ivory.vercel.app",
    "http://localhost:5173"
];

const normalizeOrigin = (value) => {
    if (typeof value !== "string") return null;
    const trimmed = value.trim();
    if (!trimmed) return null;

    try {
        return new URL(trimmed).origin;
    } catch {
        return null;
    }
};

const parseOriginValue = (value) => {
    if (typeof value !== "string" || !value.trim()) return [];

    let candidates = [value];
    try {
        const parsed = JSON.parse(value);
        if (Array.isArray(parsed)) candidates = parsed;
    } catch {
        candidates = value.split(",");
    }

    return candidates
        .map(normalizeOrigin)
        .filter(Boolean);
};

const getAllowedOrigins = () => {
    const configuredOrigins = [
        ...parseOriginValue(process.env.CLIENT_URLS),
        ...parseOriginValue(process.env.CLIENT_URL)
    ];

    return [...new Set([...DEFAULT_ALLOWED_ORIGINS, ...configuredOrigins])];
};

const createOriginChecker = (allowedOrigins) => {
    const allowed = new Set(allowedOrigins.map(normalizeOrigin).filter(Boolean));
    return (origin, callback) => {
        if (!origin || allowed.has(normalizeOrigin(origin))) {
            return callback(null, true);
        }
        const error = new Error("Origin is not allowed by CORS");
        error.statusCode = 403;
        return callback(error);
    };
};

module.exports = {
    createOriginChecker,
    getAllowedOrigins,
    normalizeOrigin,
    parseOriginValue
};

const path = require("path");
const dotenv = require("dotenv");

dotenv.config({ path: path.resolve(__dirname, "..", ".env") });

process.env.CLIENT_URLS = JSON.stringify([
    "https://digital-queue-management-ivory.vercel.app/"
]);
process.env.CLIENT_URL = "http://localhost:5173/";

const app = require("../server");

const productionOrigin = "https://digital-queue-management-ivory.vercel.app";
const localOrigin = "http://localhost:5173";
const rejectedOrigin = "https://unapproved.example";

const assert = (condition, message) => {
    if (!condition) throw new Error(message);
};

const preflight = async (baseUrl, origin) => {
    const response = await fetch(`${baseUrl}/api/auth/register/student`, {
        method: "OPTIONS",
        headers: {
            Origin: origin,
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "content-type,authorization"
        }
    });
    return response;
};

const run = async () => {
    const server = await new Promise((resolve, reject) => {
        const instance = app.listen(0, "127.0.0.1", () => resolve(instance));
        instance.once("error", reject);
    });

    try {
        const baseUrl = `http://127.0.0.1:${server.address().port}`;

        for (const origin of [productionOrigin, localOrigin]) {
            const response = await preflight(baseUrl, origin);
            assert(response.status === 204, `Preflight for ${origin} did not return HTTP 204`);
            assert(response.headers.get("access-control-allow-origin") === origin,
                `Preflight for ${origin} did not return the exact allowed origin`);
            assert(response.headers.get("access-control-allow-credentials") === "true",
                `Preflight for ${origin} did not allow credentials`);
            assert(response.headers.get("access-control-allow-methods")?.includes("POST"),
                `Preflight for ${origin} did not allow POST`);
            assert(response.headers.get("access-control-allow-headers")?.toLowerCase().includes("authorization"),
                `Preflight for ${origin} did not allow Authorization`);
        }

        const rejected = await preflight(baseUrl, rejectedOrigin);
        assert(rejected.status === 403, "Unapproved origin was not rejected");
        assert(!rejected.headers.get("access-control-allow-origin"),
            "Unapproved origin received an allow-origin header");

        const registration = await fetch(`${baseUrl}/api/auth/register/student`, {
            method: "POST",
            headers: {
                Origin: productionOrigin,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({})
        });
        assert(registration.status === 400, "Student registration route was not reachable");
        assert(registration.headers.get("access-control-allow-origin") === productionOrigin,
            "Registration response did not include the allowed origin");

        console.log("CORS integration checks passed");
    } finally {
        await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    }
};

run().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
});

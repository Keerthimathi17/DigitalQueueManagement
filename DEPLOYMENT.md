# QueueFlow deployment

This repository contains separate frontend and backend applications. Deploy the
frontend to Vercel and the backend to Render.

## Vercel frontend

Use the following project settings:

- Root Directory: `frontend`
- Framework Preset: `Vite`
- Install Command: `npm ci`
- Build Command: `npm run build`
- Output Directory: `dist`

Configure these environment variables in Vercel before building:

- `VITE_API_BASE_URL`: `https://<render-service>.onrender.com/api`
- `VITE_SOCKET_URL`: `https://<render-service>.onrender.com`

`VITE_APP_NAME` and `VITE_APP_VERSION` are optional and are not required by the
application. Never place `MONGO_URI`, `JWT_SECRET`, or other backend secrets in
Vercel environment variables. Vite variables are exposed to browser code.

The committed `frontend/vercel.json` rewrites every SPA route to `index.html`
so React Router deep links work on Vercel.

## Render backend with Docker

Use the following project settings:

- Root Directory: `backend`
- Environment: `Docker`
- Dockerfile Path: `Dockerfile`
- Docker Build Context Directory: leave blank because `backend` is already the
  Render root directory
- Build Command: leave blank
- Start Command: leave blank

Render builds the committed `backend/Dockerfile` and runs its `npm start`
command. The Docker image installs production dependencies only and uses the
existing Express server, which creates the HTTP server, attaches Socket.IO, and
listens on `process.env.PORT`.

The Docker build context excludes `.env` files, `.env.*`, `node_modules`,
coverage output, Git metadata, and npm debug logs. No secrets are copied into
the image. Inject `MONGO_URI` and `JWT_SECRET` through Render environment
variables at runtime.

Configure these environment variables in Render:

- `MONGO_URI`: MongoDB Atlas connection URI for the QueueFlow database.
- `JWT_SECRET`: A long random secret used to sign authentication tokens.
- `JWT_EXPIRES_IN`: Optional token lifetime, for example `1d`.
- `NODE_ENV`: `production`
- `CLIENT_URLS`: The exact deployed Vercel origin, for example
  `https://queueflow.vercel.app`. Use a comma-separated list if multiple
  production or preview origins are intentionally allowed.
- `CLIENT_URL`: An alternative single-origin setting. Use either this or
  `CLIENT_URLS`; `CLIENT_URLS` takes precedence.

The backend also permits the exact production frontend origin
`https://digital-queue-management-ivory.vercel.app` and local development
origin `http://localhost:5173` by default. `CLIENT_URL` and `CLIENT_URLS`
are combined and normalized, so comma-separated values, JSON arrays, and
trailing slashes are accepted.

Render provides `PORT` automatically. Do not set it manually unless you are
using a non-Render environment. The server listens on `process.env.PORT`.

`ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` are only needed when using
the existing `npm run provision-admin` script. They are not required for normal
server startup.

## Manual deployment steps

1. Create or select a Render Web Service using the Docker environment.
2. Set Root Directory to `backend` and Dockerfile Path to `Dockerfile`.
3. Leave Render's Docker build and start commands blank so the Dockerfile
   controls the build and startup.
4. Add the Render environment variables. Use the MongoDB Atlas URI without
   copying it into source files.
5. Create or select the Vercel frontend project with `frontend` as its root.
6. Add the two `VITE_*` variables using the Render service URL.
7. Deploy the backend Docker image, then verify
   `https://<render-service>.onrender.com/health`
   returns HTTP 200.
8. Deploy the frontend and verify the Vercel production URL.
9. Set `CLIENT_URLS` in Render to the exact Vercel production origin, including
   `https://` and without a trailing slash. Redeploy the backend if this value
   changes.
10. Verify a protected route and a React Router deep link by refreshing them in
   the browser. Verify login, REST requests, and real-time Socket.IO events.

For MongoDB Atlas, configure the database access and network access required
by your Render service. Do not copy credentials into this repository.

# QueueFlow - Digital Queue Management System

QueueFlow is a full-stack college service queue application. Students generate
and track tokens, staff manage assigned queues, and administrators manage
accounts, services, and live queue activity.

## Technology

- Frontend: React 19, Vite, React Router, Socket.IO Client
- Backend: Node.js, Express, Socket.IO, JWT, bcryptjs
- Database: MongoDB Atlas with Mongoose
- Deployment: Vercel frontend, Render backend, Docker-enabled backend

## Architecture

The frontend calls the backend through `/api` routes and receives live queue
updates through Socket.IO. The backend verifies JWTs, applies role-based
authorization, stores records in MongoDB, and publishes events only after
successful database operations.

```text
frontend/
  src/pages/       React routes and role dashboards
  src/components/  Shared UI components
  src/services/    REST and Socket.IO clients
  src/config/      Build-time runtime configuration
backend/
  controllers/     REST request logic
  routes/          Express route definitions
  middleware/      JWT authentication and authorization
  models/          Mongoose schemas
  scripts/         Syntax and integration checks
  socket.js        Authenticated Socket.IO rooms
  server.js        Express and HTTP server entry point
```

## Local setup

Requirements: Node.js 20+, npm, and access to a MongoDB database.

```powershell
git clone <repository-url>
Set-Location digital-queue-management

Set-Location backend
npm ci
Copy-Item .env.example .env
Set-Location ..\frontend
npm ci
Copy-Item .env.example .env
```

Edit the local `.env` files without committing them.

### Backend variables

| Variable | Purpose |
| --- | --- |
| `MONGO_URI` | MongoDB Atlas connection URI |
| `JWT_SECRET` | Long random JWT signing secret |
| `JWT_EXPIRES_IN` | Optional JWT lifetime, for example `1d` |
| `NODE_ENV` | `development` or `production` |
| `PORT` | Local HTTP port; Render supplies this in production |
| `CLIENT_URLS` | Comma-separated allowed frontend origins |
| `CLIENT_URL` | Alternative single allowed origin |

### Frontend variables

| Variable | Purpose |
| --- | --- |
| `VITE_API_BASE_URL` | Backend API URL ending in `/api` |
| `VITE_SOCKET_URL` | Backend origin used for Socket.IO |

Never place backend secrets in Vite variables.

## Run locally

Start the backend:

```powershell
Set-Location backend
npm run dev
```

Start the frontend in a second terminal:

```powershell
Set-Location frontend
npm run dev
```

The frontend defaults to Vite's local URL. Set `VITE_API_BASE_URL` and
`VITE_SOCKET_URL` to the backend origin in `frontend/.env`.

## Checks

```powershell
Set-Location backend
npm run check
npm run test:cors
npm run test:integration
npm run test:socket

Set-Location ..\frontend
npm run lint
npm run build
```

The integration scripts require `MONGO_URI` and create temporary test records.
They remove their test records after completion. Do not run destructive
database cleanup against production data.

## Docker

The backend Dockerfile uses production dependencies and `npm start`.

```powershell
Set-Location backend
docker build -t queueflow-backend .
docker run --rm -p 10000:10000 --env-file .env queueflow-backend
```

The Docker build context excludes `.env`, node modules, coverage, and Git
metadata.

## API overview

- `POST /api/auth/register/student` - public student registration
- `POST /api/auth/student/login` - student login
- `POST /api/auth/staff/login` - staff login
- `POST /api/auth/admin/login` - admin login
- `GET/PATCH /api/user/profile` - authenticated profile
- `PATCH /api/user/password` - authenticated password update
- `GET /api/services` - active services
- `POST /api/tokens` - student token generation
- `GET /api/tokens/my` - student token history
- `GET /api/tokens` - admin/staff queue tokens
- `PATCH /api/tokens/:id/status` - staff/admin status transition
- `PATCH /api/tokens/:id/cancel` - token cancellation
- `GET /api/admin/dashboard` - admin statistics
- `GET/POST /api/admin/students` - admin student management
- `GET/POST /api/admin/staff` - admin staff management
- `PATCH/DELETE /api/admin/users/:id` - admin account management

Protected routes require `Authorization: Bearer <JWT>`. Public admin
registration is rejected.

## Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for Vercel, Render, Docker, CORS, and
environment-variable configuration. Do not commit secrets or place backend
secrets in Vercel.

## Git submission

```powershell
git status
git add README.md DEPLOYMENT.md backend frontend
git commit -m "Complete QueueFlow full-stack application"
git push origin main
```

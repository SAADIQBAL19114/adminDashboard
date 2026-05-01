# Pedestrian Psychology Machine — Developer Guide

Everything a developer needs to set up, run, and maintain this project.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Tech Stack](#2-tech-stack)
3. [Project Structure](#3-project-structure)
4. [Environment Variables & Credentials](#4-environment-variables--credentials)
5. [Running Locally](#5-running-locally)
6. [Production Deployment](#6-production-deployment)
7. [Database](#7-database)
8. [Cloudinary (Media Storage)](#8-cloudinary-media-storage)
9. [Authentication & Roles](#9-authentication--roles)
10. [API Reference](#10-api-reference)
11. [Admin Seeding](#11-admin-seeding)
12. [File Upload Rules](#12-file-upload-rules)

---

## 1. Project Overview

**Pedestrian Psychology Machine (PPM)** is a research web application built for Technische Universität Ilmenau. It collects pedestrian behaviour data through a 12-question scenario survey and a video recording tool. Research staff (admin/moderator) can view responses, manage questions, and audit activity through a protected admin dashboard.

---

## 2. Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui |
| Routing | React Router DOM v6 |
| Charts | Chart.js + react-chartjs-2 |
| Backend | Node.js, Express.js |
| Database | MongoDB (Mongoose ODM) |
| Session auth | express-session (cookie-based) |
| Media storage | Cloudinary |
| File uploads | Multer (temp disk → Cloudinary) |
| Video recorder | Custom JSX component with MediaRecorder API |

---

## 3. Project Structure

```
website_psm/
├── src/                          # React frontend
│   ├── components/               # Shared UI components (shadcn/ui)
│   │   └── survey/               # Survey-specific components
│   ├── pages/                    # Top-level page components
│   │   ├── Index.tsx             # Homepage
│   │   ├── Survey.tsx            # Survey flow
│   │   ├── AdminLogin.tsx        # Admin login page
│   │   ├── AdminDashboard.tsx    # Admin shell (nav + tab routing)
│   │   └── admin/tabs/           # Dashboard tab components
│   │       ├── DashboardTab.tsx  # Charts + response table
│   │       ├── UsersTab.tsx      # User management
│   │       ├── QuestionsTab.tsx  # Question + demographic field editor
│   │       └── LogsTab.tsx       # Activity log viewer
│   ├── types/
│   │   └── admin.ts              # Shared TypeScript interfaces
│   ├── utils/
│   │   └── chartUtils.ts         # Chart data helpers
│   └── video-recorder/           # Video recorder feature (plain JSX)
│       ├── VideoRecorderPage.jsx
│       ├── video-recorder.css
│       └── components/
│           └── AuthModal.jsx     # Login/signup modal
│
├── server/                       # Express backend
│   ├── index.js                  # App entry point, middleware, route mounts
│   ├── .env                      # Real credentials (see Section 4)
│   ├── .env.example              # Template
│   ├── config/
│   │   └── cors.js               # CORS options
│   ├── middleware/
│   │   └── auth.js               # requireAuth, requireAdmin, requireModerator, requireVideoAccess
│   ├── models/
│   │   ├── Response.js           # Survey response schema
│   │   ├── Question.js           # Scenario question schema
│   │   ├── DemographicField.js   # Demographic form field schema
│   │   └── ActivityLog.js        # Audit log schema (TTL 90 days)
│   ├── routes/
│   │   └── survey.routes.js      # All public + moderator survey API routes
│   ├── admin/
│   │   ├── admin.routes.js       # Auth + user management routes
│   │   ├── admin.controller.js   # Login, logout, getMe, role/user management
│   │   ├── questions.routes.js   # Question + demographic field CRUD (admin only)
│   │   └── logs.routes.js        # Activity log query route (admin only)
│   ├── seeds/
│   │   └── index.js              # Seed super-admin, questions, demographic fields on startup
│   ├── utils/
│   │   ├── activityLogger.js     # Fire-and-forget activity log writer
│   │   └── uploadHelper.js       # Multer config + uploadToCloudinary helper
│   └── video/
│       ├── models/
│       │   ├── User.js           # Registered user schema (all roles)
│       │   └── Video.js          # Uploaded video record schema
│       ├── routes/
│       │   ├── video.js          # Video upload/list/delete/CSV routes
│       │   └── user.js           # Video user registration/login routes
│       ├── controllers/
│       │   └── video.js          # Video upload logic + ffprobe validation
│       ├── services/
│       │   ├── videoService.js   # logVideoEvent, checkVideoIntegrity
│       │   └── csvExport.js      # exportVideosCsv
│       └── utils/
│           └── cloudinaryConfig.js  # Cloudinary + multer config for video uploads
│
├── public/                       # Static assets served by Vite
│   ├── 1.png … 12.jpg            # Default question images
│   └── video.mp4 … video-4.mp4  # Default question videos
│
├── package.json                  # Root scripts (dev, build, start)
├── vite.config.ts
├── tailwind.config.ts
├── USER_GUIDE.md
└── DEVELOPER_GUIDE.md
```

---

## 4. Environment Variables & Credentials

Create `server/.env` with the following values. The file is committed to this private repo for team continuity.

```env
# ── MongoDB ───────────────────────────────────────────────────────────────────
# University server MongoDB instance
MONGODB_URI=mongodb://ppm:A761_h827-ah5@141.24.208.32:27027/ppm?authSource=admin

# ── Cloudinary (media uploads for question images/videos and recorded videos) ─
CLOUDINARY_CLOUD_NAME=dikmbwdmc
CLOUDINARY_API_KEY=628457899745389
CLOUDINARY_API_SECRET=bFKyiZuLWRRZ5McM713miGYTq5M

# ── Server ────────────────────────────────────────────────────────────────────
PORT=5001
SESSION_SECRET=cjewnfjcnjewnfcj55645

# Comma-separated list of allowed CORS origins
CORS_ORIGINS=http://localhost:5001,http://localhost:8080,https://yourdomain.com

# ── Admin account (auto-seeded on first server start if no admin exists) ──────
ADMIN_EMAIL=qais.yousef@tu-ilmenau.de
ADMIN_PASSWORD=password123
ADMIN_FIRST_NAME=Qais
ADMIN_LAST_NAME=Yousef
```

> **MongoDB fallback**: if `MONGODB_URI` is not set in the environment, `server/index.js` falls back to the hardcoded connection string `mongodb://ppm:A761_h827-ah5@141.24.208.32:27027/ppm?authSource=admin`. This is the live university server database.

---

## 5. Running Locally

### Prerequisites

- Node.js ≥ 18
- npm ≥ 10

### Install dependencies

```bash
npm install          # installs frontend deps + runs postinstall which installs server deps
```

Or separately:

```bash
npm install                        # frontend
npm install --prefix server        # backend
```

### Run in development

```bash
npm run dev:all      # starts both Vite (port 8080) and Express (port 5001) concurrently
```

Or separately in two terminals:

```bash
npm run dev:server   # Express on :5001
npm run dev:client   # Vite on :8080
```

The Vite dev server proxies `/api` requests to Express. This is configured in `vite.config.ts`.

### Build for production

```bash
npm run build        # outputs to dist/
```

Then start the Express server which serves the built frontend:

```bash
npm start            # node server/index.js
```

Open `http://localhost:5001`.

---

## 6. Production Deployment

The app is deployed on the TU Ilmenau university server at IP `141.24.208.32`.

### Deploy steps

1. SSH into the server.
2. Pull the latest code from the repository.
3. Run `npm install` and `npm run build`.
4. Restart the Node.js process (PM2 or systemd depending on the server setup):
   ```bash
   pm2 restart ppm    # if using PM2
   ```
5. The server listens on port 5001. A reverse proxy (nginx) forwards traffic from port 80/443 to 5001.

### Environment on the server

The `.env` file must exist at `server/.env` (or the root `.env` if configured). Since this is a private repo, it is committed directly. No additional setup is required — just pull and restart.

---

## 7. Database

- **Host**: `141.24.208.32:27027` (TU Ilmenau university server)
- **Database name**: `ppm`
- **Username**: `ppm`
- **Password**: `A761_h827-ah5`
- **Auth source**: `admin`
- **Full URI**: `mongodb://ppm:A761_h827-ah5@141.24.208.32:27027/ppm?authSource=admin`

### Collections

| Collection | Purpose |
|---|---|
| `users` | All registered accounts (admin, moderator, user roles) |
| `responses` | Survey submissions |
| `questions` | The 12 scenario questions (text, choices, image URL, video URL) |
| `demographicfields` | The 10 demographic form fields and their options |
| `videos` | Metadata for recorded/uploaded videos |
| `activitylogs` | Admin/moderator action audit log (auto-expires after 90 days via TTL index) |

### Seeding

On every server start, `server/seeds/index.js` runs automatically. It is idempotent — it checks for existing records before inserting:

- **Super-admin**: seeded from `ADMIN_EMAIL` / `ADMIN_PASSWORD` env vars if no admin user exists.
- **Questions**: all 12 questions seeded if the collection is empty.
- **Demographic fields**: all 10 fields seeded if the collection is empty.

To reset and re-seed questions or fields, drop the relevant MongoDB collection and restart the server.

---

## 8. Cloudinary (Media Storage)

Cloudinary is used for two purposes:

| Purpose | Folder in Cloudinary | Upload trigger |
|---|---|---|
| Question images/videos (admin upload) | `survey-questions/` | Admin Questions tab in dashboard |
| User-recorded videos | `video-recordings/` | Video Recorder page |

### Credentials

```
Cloud name:  dikmbwdmc
API key:     628457899745389
API secret:  bFKyiZuLWRRZ5McM713miGYTq5M
```

Log in at [cloudinary.com](https://cloudinary.com) with the credentials above to view, manage, or delete uploaded media.

### Upload constraints (question media)

- Images: PNG or JPEG only, max 20 MB
- Videos: MP4 only, max 20 MB

These are enforced both client-side (React, with toast feedback) and server-side (Multer `fileFilter` + `limits`).

---

## 9. Authentication & Roles

Authentication is cookie-based using `express-session`. There is no JWT.

| Role | Who | Capabilities |
|---|---|---|
| `user` | Video recorder registrants | Record and upload videos |
| `moderator` | Research staff | View survey responses, download CSV, view dashboard charts |
| `admin` | Principal researcher | Everything — plus user management, question editing, log viewing, video deletion |

### Middleware guards

| Middleware | Used for |
|---|---|
| `requireAuth` | Any session-protected route |
| `requireModerator` | Survey response viewing/CSV download |
| `requireAdmin` | User management, question CRUD, log viewing, response deletion, video admin |
| `requireVideoAccess` | Video upload (users + admins; moderators blocked) |

### Session

- Sessions are stored in memory (default express-session store). On server restart, sessions are lost and users must log in again.
- Session cookie max age: 24 hours.
- In production, `cookie.secure = true` (requires HTTPS).

---

## 10. API Reference

### Survey routes (`/api`)

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/submit` | none | Submit a survey response |
| POST | `/check-email` | none | Check if email already submitted |
| GET | `/responses/stats` | none | Aggregated answer counts per question |
| GET | `/responses` | moderator+ | All survey responses |
| GET | `/download` | moderator+ | Download all responses as CSV |
| GET | `/demographic-fields` | none | Demographic form field config |
| GET | `/questions` | none | All 12 scenario questions |
| DELETE | `/responses/:id` | admin | Delete one response |
| DELETE | `/responses` | admin | Bulk delete responses (body: `{ ids: [...] }`) |

### Admin routes (`/api/admin`)

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/login` | none | Admin/moderator login |
| POST | `/logout` | none | Destroy session |
| GET | `/me` | auth | Current user info |
| GET | `/users` | admin | List all users |
| PATCH | `/users/:id/role` | admin | Change a user's role |
| DELETE | `/users/:id` | admin | Delete a user |

### Questions routes (`/api/admin/questions`)

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/` | admin | List all questions |
| PUT | `/:qId` | admin | Update question text/choices |
| POST | `/:qId/media` | admin | Upload image or video for a question |
| DELETE | `/:qId/media` | admin | Remove image or video from a question |
| GET | `/demographic` | admin | List all demographic fields |
| PUT | `/demographic/:fieldId` | admin | Update a demographic field label/options |

### Logs routes (`/api/admin/logs`)

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/` | admin | Query activity logs (params: `page`, `limit`, `action`, `from`, `to`) |

### Video routes (`/api/video/videos`)

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/` | user/admin | Upload a recorded video |
| POST | `/log` | none | Client-side error logging |
| GET | `/` | admin | List all videos |
| DELETE | `/:id` | admin | Delete a video |
| GET | `/export-csv` | admin | Export video metadata as CSV |

### Video user routes (`/api/video/users`)

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/register` | none | Register a new video-recorder user |
| POST | `/login` | none | Login as video-recorder user |
| POST | `/logout` | none | Logout video-recorder user |
| GET | `/me` | auth | Current video-recorder user info |

---

## 11. Admin Seeding

The super-admin is created automatically from environment variables on first startup. There is no manual step required.

To create a **moderator** account:
1. Register an account through the Video Recorder sign-up form (or directly insert into MongoDB).
2. Log in to the Admin Dashboard.
3. Go to the **Users** tab.
4. Find the user and change their role to `moderator`.

That user can now log in at `/admin/login`.

---

## 12. File Upload Rules

### Question media (admin → Cloudinary via `server/utils/uploadHelper.js`)

- Accepted types: `image/png`, `image/jpeg`, `video/mp4`
- Max file size: **20 MB**
- Files are uploaded to temp disk first, then transferred to Cloudinary, then deleted locally

### Recorded videos (video recorder → Cloudinary via `server/video/utils/cloudinaryConfig.js`)

- Accepted format: `.webm` (MediaRecorder browser output)
- No client-side size limit (chunked upload via `cloudinary.uploader.upload_large`)
- Stored in the `video-recordings/` Cloudinary folder

# Single-App Deployment (GraphicalReport + VideoRecorder)

This branch is prepared as one deployable app.

## Commands

```bash
npm install
npm run build
npm start
```

## What this does

- Builds one React frontend (`dist/`)
- Starts one Node backend (`server/index.js`)
- Backend serves both API and built frontend
- Both websites are available inside one app:
  - Main app: `/`
  - Video Recorder: `/video-recorder`

## Required environment variables (server)

Set these on the server before `npm start`:

- `PORT` (optional, default `5001`)
- `CORS_ORIGINS` (optional, comma-separated)
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

## Notes

- Video upload temp files are stored in `server/uploads/`.
- Existing survey API endpoints stay under `/api/*`.
- Video Recorder APIs are under `/api/video/*`.

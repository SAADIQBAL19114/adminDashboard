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

MONGODB_URI=mongodb+srv://infohasanbyte_db_user:hassan123@cluster0.jbyvzrj.mongodb.net/video
CLOUDINARY_CLOUD_NAME=dikmbwdmc
CLOUDINARY_API_KEY=628457899745389
CLOUDINARY_API_SECRET=bFKyiZuLWRRZ5McM713miGYTq5M
PORT=5001 or any avilable PORT
CORS_ORIGINS=complete website domain eg: https://website.com

## Notes

- Video upload temp files are stored in `server/uploads/`.
- Existing survey API endpoints stay under `/api/*`.
- Video Recorder APIs are under `/api/video/*`.

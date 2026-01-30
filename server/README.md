# Pedestrian Survey Backend

Express + MongoDB backend for the Pedestrian Intention Survey application.

## Setup Instructions

### 1. Install Dependencies

```bash
cd server
npm install
```

### 2. Start the Server

```bash
npm start
```

Or for development with auto-reload:

```bash
npm run dev
```

The server will start on `http://localhost:5000`

## API Endpoints

### Public Endpoints

- `POST /api/submit` - Submit survey response
  - Body: All demographic fields + q1-q12 answers
  - Validates email uniqueness
  - Returns 201 on success

### Admin Endpoints (require authentication)

- `POST /api/admin/login` - Admin login
  - Body: `{ username, password }`
  - Default credentials: `qais` / `password7861212109` (CHANGE THIS!)
  - Creates session cookie

- `POST /api/admin/logout` - Admin logout

- `GET /api/responses` - Get all survey responses
  - Returns array of all responses

- `GET /api/download` - Download responses as CSV
  - Returns CSV file

### Health Check

- `GET /api/health` - Server status check

## Security Notes

⚠️ **IMPORTANT**: Before deploying to production:

1. Change the admin password hash in `index.js`
2. Change the session secret
3. Enable HTTPS and set `cookie.secure: true`
4. Add rate limiting
5. Add input sanitization
6. Consider environment variables for sensitive data

## MongoDB Connection

The MongoDB connection string is already configured in the code:
```
mongodb://ppm:A761_h827-ah5@141.24.208.32:27027/ppm?authSource=admin
```

## Running Both Frontend and Backend

1. Start the backend server:
   ```bash
   cd server
   npm start
   ```

2. In a new terminal, start the frontend (it runs on port 8080 by default)

3. The frontend will make API calls to `http://localhost:5000`

## CORS Configuration

The backend is configured to accept requests from `http://localhost:8080` .

If you deploy the frontend elsewhere, update the CORS origin in `index.js`.

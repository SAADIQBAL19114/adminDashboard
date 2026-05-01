# Pedestrian Psychology Machine — Deployment Guide

This document is for the server/IT administrator responsible for deploying and maintaining the application on the university server.

---

## 1. Server Details

| Item | Value |
|---|---|
| Server IP | 141.24.208.32 |
| Application port | 5001 |
| MongoDB port | 27027 |
| Database name | ppm |
| OS | Linux (university server) |

---

## 2. Prerequisites

Install the following on the server if not already present:

```bash
# Node.js v18 or higher
node --version    # must be >= 18

# npm v10 or higher (comes with Node)
npm --version

# Git
git --version

# PM2 (process manager — keeps the app running after SSH disconnect)
npm install -g pm2

# Nginx (reverse proxy — forwards port 80/443 to 5001)
nginx -v
```

---

## 3. First-Time Setup

### 3.1 Clone the repository

```bash
cd /var/www          # or wherever you want to place the app
git clone https://gitlab.tu-ilmenau.de/qayo2953/website_psm.git
cd website_psm
git checkout main    # use the main branch for production
```

### 3.2 Install dependencies

```bash
npm install          # installs frontend deps and automatically installs server deps too
```

### 3.3 Create the environment file

The `server/.env` file is included in the repository. It should already exist after cloning. Verify it:

```bash
cat server/.env
```

It must contain the following (values are already correct for this project):

```env
MONGODB_URI=mongodb://ppm:A761_h827-ah5@141.24.208.32:27027/ppm?authSource=admin

CLOUDINARY_CLOUD_NAME=dikmbwdmc
CLOUDINARY_API_KEY=628457899745389
CLOUDINARY_API_SECRET=bFKyiZuLWRRZ5McM713miGYTq5M

PORT=5001
SESSION_SECRET=cjewnfjcnjewnfcj55645
CORS_ORIGINS=http://localhost:5001,https://your-domain.com

ADMIN_EMAIL=qais.yousef@tu-ilmenau.de
ADMIN_PASSWORD=password123
ADMIN_FIRST_NAME=Qais
ADMIN_LAST_NAME=Yousef
```

> **CORS_ORIGINS**: add the actual public domain of the site (e.g. `https://ppm.tu-ilmenau.de`) to this comma-separated list. Without it, the browser will block API requests.

### 3.4 Build the frontend

```bash
npm run build
```

This compiles the React frontend into `dist/`. The Express server serves this folder automatically.

### 3.5 Start the application with PM2

```bash
pm2 start server/index.js --name ppm
pm2 save                  # persist so it restarts on server reboot
pm2 startup               # generates and prints a systemd command — run the printed command as root
```

Verify the app is running:

```bash
pm2 status
curl http://localhost:5001/api/health
# expected: {"status":"OK","message":"Server is running"}
```

---

## 4. Nginx Configuration

Create a new nginx site config:

```bash
sudo nano /etc/nginx/sites-available/ppm
```

Paste the following (replace `your-domain.com` with the actual domain):

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # Increase max upload size (videos can be large)
    client_max_body_size 500M;

    location / {
        proxy_pass         http://localhost:5001;
        proxy_http_version 1.1;
        proxy_set_header   Upgrade $http_upgrade;
        proxy_set_header   Connection 'upgrade';
        proxy_set_header   Host $host;
        proxy_set_header   X-Real-IP $remote_addr;
        proxy_set_header   X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_cache_bypass $http_upgrade;

        # Timeouts for large video uploads
        proxy_read_timeout  600s;
        proxy_send_timeout  600s;
        proxy_connect_timeout 60s;
    }
}
```

Enable the site and reload nginx:

```bash
sudo ln -s /etc/nginx/sites-available/ppm /etc/nginx/sites-enabled/
sudo nginx -t          # test config — must say "syntax is ok"
sudo systemctl reload nginx
```

### 4.1 HTTPS (recommended)

If certbot is available on the server:

```bash
sudo certbot --nginx -d your-domain.com
```

This automatically updates the nginx config to use SSL and sets up auto-renewal.

---

## 5. Updating the Application (Future Deployments)

Every time a new version is merged into `main` and needs to go live:

```bash
cd /var/www/website_psm
git pull origin main
npm install            # in case new packages were added
npm run build          # rebuild the frontend
pm2 restart ppm        # restart the server
```

The whole process takes about 1–2 minutes.

---

## 6. Database

MongoDB is already running on this server at port `27027`. The application connects automatically using the URI in `.env`. No additional database setup is needed.

### Useful MongoDB commands (if direct access is needed)

```bash
# Connect to the database
mongosh "mongodb://ppm:A761_h827-ah5@141.24.208.32:27027/ppm?authSource=admin"

# Inside mongosh — check collections
show collections

# Count survey responses
db.responses.countDocuments()

# Count registered video users
db.users.countDocuments()
```

---

## 7. Cloudinary (Media Storage)

All uploaded images and videos (question media + user-recorded videos) are stored in Cloudinary, not on the server disk. Uploaded files are temporarily stored in `server/uploads/` and immediately transferred to Cloudinary, then deleted locally.

| Item | Value |
|---|---|
| Cloud name | dikmbwdmc |
| API key | 628457899745389 |
| API secret | bFKyiZuLWRRZ5McM713miGYTq5M |
| Dashboard | https://cloudinary.com (log in with the credentials above) |
| Question media folder | `survey-questions/` |
| Recorded video folder | `video-recordings/` |

No Cloudinary configuration is needed on the server — it is handled entirely through the `.env` file.

---

## 8. Admin Account

The admin account is created automatically on the first server start (via the seed script). Credentials:

| Item | Value |
|---|---|
| Login URL | `/admin/login` |
| Email | qais.yousef@tu-ilmenau.de |
| Password | password123 |

> **Important**: change the admin password after the first login by updating `ADMIN_PASSWORD` in `server/.env` and restarting the server, then updating the password directly in MongoDB.

---

## 9. Monitoring & Logs

```bash
# View live application logs
pm2 logs ppm

# View last 200 lines
pm2 logs ppm --lines 200

# Monitor CPU and memory usage
pm2 monit

# Check nginx access logs
sudo tail -f /var/log/nginx/access.log

# Check nginx error logs
sudo tail -f /var/log/nginx/error.log
```

---

## 10. Troubleshooting

| Problem | Likely cause | Fix |
|---|---|---|
| Site returns 502 Bad Gateway | Node app not running | `pm2 restart ppm` |
| API returns CORS error | Domain not in `CORS_ORIGINS` | Add domain to `CORS_ORIGINS` in `server/.env`, restart |
| MongoDB connection fails | DB unreachable or wrong URI | Check `MONGODB_URI` in `.env`; verify port 27027 is open |
| Video upload fails | Cloudinary keys wrong or missing | Check `.env` Cloudinary values |
| Admin login says "Access denied" | Admin not seeded | Check `ADMIN_EMAIL`/`ADMIN_PASSWORD` in `.env`; restart server to trigger seed |
| Large video upload times out | Nginx timeout too short | Increase `proxy_read_timeout` in nginx config |
| Changes not reflected after deploy | Old build | Run `npm run build` again, then `pm2 restart ppm` |

---

## 11. Port Summary

| Service | Port | Notes |
|---|---|---|
| Express (Node.js) | 5001 | Internal only — accessed via nginx proxy |
| MongoDB | 27027 | Internal only — not exposed to internet |
| Nginx (HTTP) | 80 | Public |
| Nginx (HTTPS) | 443 | Public — requires SSL certificate |

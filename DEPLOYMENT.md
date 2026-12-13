# Deployment guide — drshiasi

## Requirements
- Node.js 22+ and npm
- MySQL 8+ (or MariaDB 10.6+) with a `utf8mb4` database
- An S3-compatible bucket (ArvanCloud Object Storage), **private**
- Nginx (or another reverse proxy) in front of the app, with TLS

## 1. Configure the environment
Copy `.env.example` to `.env` and fill in every value:

| Variable | Notes |
| --- | --- |
| `APP_URL` | Public origin, e.g. `https://drshiasi.ir` (used for metadata, sitemap, CSRF origin checks, bucket CORS). |
| `APP_KEY` | `base64:` + 32 random bytes. Generate: `node -e "console.log('base64:'+require('crypto').randomBytes(32).toString('base64'))"`. **Changing it invalidates all sessions and download links.** |
| `DATABASE_URL` / `DB_*` | MySQL credentials. |
| `S3_*` | Endpoint, region, bucket and keys. |
| `S3_CORS_ORIGINS` | Optional extra origins (comma separated) allowed to upload course videos directly to the bucket. |

## 2. Install, migrate, build
> **Prisma version pin:** This project is pinned to Prisma **7.10.1** (`prisma`, `@prisma/client`, `@prisma/adapter-mariadb` are exact versions) because Prisma 8 is still an RC (`8.0.0-rc.x`) and dropped the `prisma generate` CLI command. Do **not** run `npm install prisma@latest` (or any `@latest`/`@next`) on the server — it installs Prisma 8 and the build fails with `` `prisma generate` is a Prisma 7 command and is not available in Prisma 8 ``. Always deploy with `npm ci` (installs exactly what `package-lock.json` pins).
>
> If you previously installed on the server, remove the Prisma 8 install first:
> ```bash
> rm -rf node_modules
> npm ci                 # installs pinned Prisma 7.10.1, then runs `prisma generate`
> npx prisma --version   # must print: prisma : 7.10.1
> ```
> (`npm run clean-install` does the full reset including regenerating the lockfile — only use it if `npm ci` reports lockfile/`package.json` out of sync, then commit the regenerated `package-lock.json`.)

```bash
npm ci                 # also runs `prisma generate`
npm run db:migrate     # applies prisma/migrations
npm run db:seed        # first deploy only: creates the default admin (+ demo content unless SEED_CONTENT=0)
npm run storage:setup  # makes the bucket private and sets CORS for APP_URL (+ S3_CORS_ORIGINS)
npm run build
npm run start          # listens on :3000 (use PM2/systemd to keep it running)
```

Create or reset an admin at any time:
```bash
npm run admin:create -- --name "Admin" --phone 09120000000 --password "a-strong-password"
```
**Change the seeded admin password (`admin123`) immediately after the first login.**

## 3. Nginx (important for security)
The app trusts `X-Real-IP` / the first `X-Forwarded-For` hop for rate limiting, login lockouts and per-IP download-link limits. Nginx must **overwrite** these headers so clients cannot spoof them, and the app port must not be reachable directly from the internet.

```nginx
server {
    listen 443 ssl http2;
    server_name drshiasi.ir;

    client_max_body_size 820m;          # media library uploads (videos up to 800 MB)

    location /api/admins/media/upload {
        proxy_pass http://127.0.0.1:3000;
        proxy_request_buffering off;    # stream uploads straight through
        proxy_read_timeout 900s;
        proxy_send_timeout 900s;
        include /etc/nginx/snippets/shiasi-proxy.conf;
    }

    location /dl/ {
        proxy_pass http://127.0.0.1:3000;
        proxy_buffering off;            # stream paid videos (Range supported)
        proxy_read_timeout 3600s;
        include /etc/nginx/snippets/shiasi-proxy.conf;
    }

    location / {
        proxy_pass http://127.0.0.1:3000;
        include /etc/nginx/snippets/shiasi-proxy.conf;
    }
}
```
`/etc/nginx/snippets/shiasi-proxy.conf`:
```nginx
proxy_http_version 1.1;
proxy_set_header Host              $host;
proxy_set_header X-Real-IP         $remote_addr;
proxy_set_header X-Forwarded-For   $remote_addr;   # overwrite, never append client values
proxy_set_header X-Forwarded-Proto $scheme;
proxy_set_header X-Forwarded-Host  $host;
proxy_set_header Upgrade           $http_upgrade;
proxy_set_header Connection        "upgrade";
```
Behind a CDN (e.g. ArvanCloud CDN), use its real-IP module (`set_real_ip_from` + `real_ip_header`) so `$remote_addr` is the visitor's IP.

## 4. How files are stored
- **Media library** → `public/…` keys in the bucket, served by the app at clean URLs such as `/products/images/image.png` (only files registered in the database are served).
- **Paid course videos** → `private/courses/<id>/videos/<random>.<ext>`. They are uploaded by the browser directly to the bucket (resumable multipart) and are **never** reachable through public URLs. Buyers get personal links (`/dl/<token>`) that expire after the time set in *Settings → Downloads* (default 4 h), are limited to a few IPs, and are re-checked against the enrollment on every request.
- Keep the bucket **private** and never enable public listing.

## 5. Operations
- Back up the MySQL database daily; the bucket holds the files.
- Abandoned video uploads (older than 7 days) and expired download tokens are cleaned up automatically.
- Logs: errors from admin actions and file routes are printed with a `[context]` prefix to stdout.

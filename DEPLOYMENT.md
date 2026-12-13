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
| `DATABASE_URL` | The connection the app actually uses (Prisma 6 classic client, `datasource.db.url`). Password portion must be URL-encoded; keep it in sync with `DB_*`. |
| `DB_*` | Mirror of the same values (`DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` raw). Used by env validation and `npm run db:check`. |
| `S3_*` | Endpoint, region, bucket and keys. |
| `S3_CORS_ORIGINS` | Optional extra origins (comma separated) allowed to upload course videos directly to the bucket. |

## 2. Install, migrate, build
> **Prisma version pin:** This project is pinned to Prisma **6.19.3** (`prisma` and `@prisma/client` are exact versions; classic client via `DATABASE_URL`, no driver adapter) — the same major that runs the other production project on this server. Do **not** run `npm install prisma@latest` (or any `@latest`/`@next`) on the server: Prisma 8 is still an RC and Prisma 7 needs the mariadb adapter, both of which break this build. Always deploy with `npm ci` (installs exactly what `package-lock.json` pins).
>
> If you previously installed Prisma 7/8 on the server, clean it out first:
> ```bash
> rm -rf node_modules .next
> npm ci                 # installs pinned Prisma 6.19.3, then runs `prisma generate`
> npx prisma --version   # must print: prisma : 6.19.3
> ```
> (`npm run clean-install` does the full reset including regenerating the lockfile — only use it if `npm ci` reports lockfile/`package.json` out of sync, then commit the regenerated `package-lock.json`.)

```bash
npm ci                 # also runs `prisma generate`
npm run db:check       # MUST pass before build: proves DB_* reachability + credentials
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

## 2b. Troubleshooting: database connection fails at build time

History: under Prisma 7 + `@prisma/adapter-mariadb` the build died during prerendering with `P2039 / 45028 "pool failed to retrieve a connection from pool (active=0 idle=0)"` — a wrapper hiding the real cause (`Access denied` 1045, `ECONNREFUSED`, or the RSA exchange of a fresh `caching_sha2_password` account). The project now runs the Prisma 6 classic client (same major as the other production project on this server), which connects via `DATABASE_URL` with its built-in connector. If a connection failure appears at build time, diagnose with the app's own path:

```bash
# 1) Is MySQL/MariaDB running and listening where .env says?
ss -tlnp | grep -E '3306|3307'        # or: systemctl status mysql mariadb

# 2) Can the app itself connect (Prisma 6 client via DATABASE_URL)?
npm run db:check

# 3) Only then build.
npm run build
```

Typical causes and fixes:

| `db:check` prints | Meaning | Fix |
| --- | --- | --- |
| `P1000 Authentication failed` | Wrong password in `DATABASE_URL`, or user has no grant for this host | Fix the URL-encoded password in `DATABASE_URL` so it matches `DB_PASSWORD` (raw); ensure the grant covers `127.0.0.1` as used in `DB_HOST` |
| `P1001 Can't reach database server` | Nothing listening on `DB_HOST:DB_PORT` | Start MySQL/MariaDB, or correct `DB_HOST`/`DB_PORT` |
| `P1003 Database does not exist` | `DB_DATABASE` does not exist | Create the database or fix the name |

Env rules that must hold on the server: `DATABASE_URL` is the connection the app uses — its password portion **must** be URL-encoded (`&`→`%26`, `@`→`%40`, `#`→`%23`, …) and its host must match `DB_HOST`; keep `DB_*` in sync (`DB_PASSWORD` raw, never encoded); use `127.0.0.1`, not `localhost`; keep exactly **one** `DATABASE_URL` line. `?allowPublicKeyRetrieval=true` may be appended to `DATABASE_URL` for a fresh `caching_sha2_password` account.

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

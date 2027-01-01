# PRENOVIA Security Environment Configuration Guide

This guide documents all security-critical environment variables and deployment settings for running PRENOVIA safely on Homedroid or Linux hosts.

## 1. Required Production Secrets
Never commit real secrets to `.env` or source control. Inject them via host secrets or container environment variables:

| Variable | Requirement | Purpose |
| :--- | :--- | :--- |
| `SESSION_SECRET` | Min. 32 random bytes (`openssl rand -hex 32`) | Signs short-lived 15m HMAC access tokens and adaptive challenges |
| `ENCRYPTION_KEY` | Min. 32 random bytes (`openssl rand -hex 32`) | AES-256-GCM encryption for maternal health records, MFA secrets, and encrypted DB backups (separated from SQLite DB file) |
| `ADMIN_BOOTSTRAP_PASSCODE` | Strong random secret | Protects one-time first-run administrator creation on `/api/v1/admin/bootstrap` |
| `CLIENT_ORIGIN` / `APP_URL` | Exact HTTPS origin (e.g. `https://prenovia.id`) | Enforces strict CORS allowlist and CSRF Origin verification |

## 2. Authentication, Brute Force & Session Tuning
| Variable | Default | Purpose |
| :--- | :--- | :--- |
| `COOKIE_SECURE` | Auto (`true` on HTTPS) | Enforces `Secure; HttpOnly; SameSite=None; Partitioned` over HTTPS |
| `AUTH_MAX_FAILED_ATTEMPTS` | `5` | Failed attempts before temporary escalating lockout triggers |
| `AUTH_LOCKOUT_WINDOW_MINUTES` | `15` | Rolling analysis window for credential stuffing & password spraying |
| `OTP_MAX_ATTEMPTS` | `5` | Maximum wrong email OTP validations before code invalidation |
| `OTP_TTL_MINUTES` | `10` | Expiration window for email verification OTP codes |
| `OTP_MAX_SENDS_PER_WINDOW` | `3` | Maximum OTP resends per 15-minute window |
| `RESET_TOKEN_TTL_MINUTES` | `15` | Expiration window for single-use password reset tokens |
| `SESSION_IDLE_MINUTES` | `30` | Sliding inactivity expiration timeout |
| `SESSION_MAX_HOURS` | `168` (7 days) | Absolute maximum session age |
| `SESSION_REMEMBER_HOURS` | `720` (30 days) | Maximum session age when "Keep my session active" is selected |
| `AUDIT_RETENTION_DAYS` | `90` | Automatic pruning threshold for `security_events` rows |

## 3. Distributed Rate Limiter (Multi-Instance Scaling)
- Default: `RATE_LIMIT_STORE=sqlite` (atomic transactions inside `data/prenovia.sqlite`).
- Multi-instance clusters: Set `RATE_LIMIT_STORE=upstash_rest` along with `REDIS_REST_URL` and `REDIS_REST_TOKEN` to share fixed-window counters across instances.

## 4. Homedroid & HTTPS Reverse Proxy
- Always run PRENOVIA behind TLS (`https://`) using a reverse proxy (Caddy / Nginx / Cloudflare Tunnel) setting `X-Forwarded-Proto: https`.
- Ensure `data/prenovia.sqlite` and `data/backups/*.enc` remain outside the web root with `0700` directory and `0600` file permissions.
- Keep `NODE_ENV=production` and `ALLOW_DEMO_VERIFICATION=never` in production so preview verification codes are never returned in API responses.

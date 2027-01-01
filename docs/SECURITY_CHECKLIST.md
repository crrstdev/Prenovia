# PRENOVIA Pre-Deployment Security Checklist

## Infrastructure & Transport
- [x] `NODE_ENV=production` and `ALLOW_DEMO_VERIFICATION=never` set in production environment
- [x] Unique 32-byte `SESSION_SECRET` and `ENCRYPTION_KEY` injected via environment (separate from SQLite file)
- [x] `CLIENT_ORIGIN` / `APP_URL` set to exact HTTPS domain (no wildcard CORS)
- [x] Reverse proxy enforces HTTPS (`X-Forwarded-Proto: https`) enabling HSTS + `Secure` cookies
- [x] `data/` directory restricted to `0700` and `prenovia.sqlite` restricted to `0600`

## Authentication & Password Policy
- [x] Argon2id hashing active for all new passwords + legacy hash auto-rehash on login
- [x] Minimum 15-character passphrase requirement (up to 128 chars), paste allowed, breached password check active
- [x] Rate limiting across IP, `/24` subnet, account email hash, and device fingerprint
- [x] Credential stuffing & password spraying detection + adaptive challenge enabled
- [x] Email verification OTP expires in 10 minutes with max 5 attempts & resend throttling
- [x] Password reset token is cryptographically random, single-use, 15-minute TTL, and revokes all active sessions
- [x] Anti-account-enumeration responses on register & forgot-password
- [x] TOTP MFA (RFC 6238) available for all members and mandatory for administrator console access

## Web, Database & Mobile Safeguards
- [x] `HttpOnly` access + refresh cookies paired with `X-CSRF-Token` double-submit header + `Origin`/`Referer` validation
- [x] Refresh token rotation with family-wide revocation on token reuse
- [x] Zero credentials or auth tokens stored in `localStorage`
- [x] Parameterized prepared SQLite statements (`node:sqlite`) across all queries & transactions
- [x] `DOMPurify` sanitization + strict `http:`/`https:` URL check + CSP + Trusted Types directive
- [x] Maternal health sync records (`/sync/push`, `/sync/pull`) encrypted at rest with AES-256-GCM + object-level ownership checks
- [x] Android reference layer (`SecureSessionManager.kt`, `PrenoviaAuthRepository.kt`, `network_security_config.xml`) uses `EncryptedSharedPreferences` + HTTPS-only policy

## Ongoing Verification
- [ ] Run `npm test` and `bun audit` before every release tag
- [ ] Create and download an off-site encrypted backup via `/id/keamanan` (`POST /api/v1/admin/security/backup`)
- [ ] Run an external OWASP ZAP baseline scan against staging (`https://staging.prenovia.id`) before public launch

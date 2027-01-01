# PRENOVIA Security Audit & Test Execution Report

## Automated Security Test Suite (`npm test`)
Executed against live `createPrenoviaApp()` Express server + SQLite (`node:sqlite`) + Argon2id + AES-256-GCM:

| Test Case | Scope Verified | Result |
| :--- | :--- | :--- |
| Password Policy & Argon2id | Rejects `< 15` chars, known breached passwords, personal identity leaks; accepts `64+` char passphrases; hashes with `$argon2id$` | **PASS** |
| Mass Assignment & Anti-Enumeration | Strips injected `role: 'admin'` on register (`role` remains `'member'`); duplicate email returns generic `201` without leaking existence | **PASS** |
| Email OTP Brute Force | Invalidates OTP code and returns HTTP `429` after 5 failed attempts | **PASS** |
| Anti-Bot Honeypot | Silently blocks submissions filling hidden `website` honeypot without inserting DB records | **PASS** |
| CSRF, CORS & Security Headers | Rejects POST missing `X-Requested-With` (`403`), unknown CORS preflight (`403`, never `*`), mismatched `X-CSRF-Token` (`403`); enforces CSP, Trusted Types, `nosniff`, and removes `X-Powered-By` | **PASS** |
| AES-256-GCM Health Vault & IDOR | Raw SQLite `encrypted_payload` stores `v1.<iv>.<tag>.<cipher>` with zero plaintext leak; User B cannot pull or delete User A records (`404`) | **PASS** |
| Refresh Token Rotation & Reuse | Rotating refresh token issues new token; replaying old token triggers family-wide revocation (`401`) | **PASS** |
| Password Reset & SQLi / XSS | Single-use 15m reset token fails on reuse (`400`); SQLi login payload returns `401` with zero DB errors; `javascript:` / `data:` URLs & `<script>` tags neutralized | **PASS** |
| Brute Force Lockout & Stuffing Signals | `> 5` failed logins trigger escalating temporary lockout (`429`); multi-IP stuffing signal counter detects distributed attacks | **PASS** |
| Admin Bootstrap & TOTP MFA | Member blocked from `/admin/security/summary` (`403`); first-run admin bootstrap requires configured passcode & enables TOTP MFA; admin views audit log & creates encrypted backup | **PASS** |

## Dependency & Static Checks
| Check | Scope | Result |
| :--- | :--- | :--- |
| `bun audit` | 290 installed npm dependencies checked for known CVEs | **PASS** (0 vulnerabilities found) |
| `tsc --noEmit` | Full TypeScript type verification across frontend & backend | **PASS** |
| `npm run build` | Production Vite SPA compilation | **PASS** |

## External Tooling Status
| Tool / Scan | Reason | Status |
| :--- | :--- | :--- |
| OWASP ZAP Live Scan (`zap.sh`) | OWASP ZAP binary is not installed inside the container runtime; manual execution recommended against staging URL prior to production DNS cutover | **NOT TESTED** |

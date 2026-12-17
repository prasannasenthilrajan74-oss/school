# Security Architecture & Controls

## 1. Authentication & Role Separation

- **Admin Accounts**: Require `emailVerified === true` AND an active Firebase Authentication MFA factor (`TotpMultiFactorGenerator`). Both `api/_lib/authGuard.ts` (server API) and `firebase/firestore.rules` (database layer) reject Admin tokens lacking `firebase.sign_in_second_factor`.
- **Staff Accounts**: Created solely by an authenticated Admin via `/api/admin/users` (`firebase-admin` `createUser`). Passwords are never written to Firestore. Staff sign in with email and password without MFA/email-verification gates.
- **Session Revocation**: Disabling a staff user or resetting their password calls `adminAuth.revokeRefreshTokens(uid)` and sets `disabled: true`. API middleware uses `verifyIdToken(idToken, true)` (`checkRevoked = true`) to reject revoked sessions immediately.

## 2. Server-Side Authorization Matrix

| Operation | Public | Staff | Admin (MFA) | Enforcement |
| :--- | :---: | :---: | :---: | :--- |
| Submit Admission Enquiry | Yes (throttled) | Yes | Yes | `/api/enquiries/submit` |
| List Active Enquiries | No | Yes | Yes | `/api/enquiries/list` |
| View Soft-Deleted Enquiries | No | **403** | Yes | `/api/enquiries/list` & Rules |
| Add Call Remark / Flag Duplicate | No | Yes | Yes | `/api/enquiries/update` |
| Change Status / Edit Details / Follow-Up | No | Policy-locked (**403** default) | Yes | `/api/enquiries/update` |
| Soft Delete / Restore / Permanent Delete | No | **403** | Yes | `/api/enquiries/update` |
| Approve / Dismiss Duplicate Merge | No | **403** | Yes | `/api/enquiries/merge-duplicate` |
| Export Enquiries `.xlsx` | No | **403** | Yes | `/api/enquiries/export` |
| Create / Disable / Reset / Delete Staff | No | **403** | Yes | `/api/admin/users` |

## 3. Firestore & Storage Rules

- `firebase/firestore.rules` denies all reads and writes by default (`allow read, write: if false`).
- All mutations (`enquiries`, `enquiry_activity`, `duplicate_reviews`, `users`, `system_settings`, `rate_limits`) are blocked from browser Firestore SDKs (`allow write: if false;`), preventing client tampering with roles or audit history.
- `firebase/storage.rules` denies all Firebase Storage access by default; public imagery is served statically from `public/images/`.

## 4. Spam, Input & Export Hardening

- **Anti-Spam**: Combines hidden honeypot validation, Firestore-backed rate limiting (max 5 submissions/15 min per hashed IP and 3 submissions/hour per normalized mobile), optional Cloudflare Turnstile / reCAPTCHA verification (`CAPTCHA_SECRET_KEY`), and Firebase App Check token verification (`ENFORCE_APP_CHECK=true`).
- **Input Validation**: Rejects HTML/script angle brackets, control characters, invalid Indian mobile numbers, unapproved class/academic-year values, oversized messages (>1,500 chars), and missing privacy consent.
- **Spreadsheet Formula Injection Protection**: `neutralizeSpreadsheetCell()` prefixes leading `=`, `+`, `-`, `@`, `\t`, and `\r` characters with `'` before writing `.xlsx` cells.
- **HTTP Security Headers**: Configured in `vercel.json` (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`, and `Cache-Control: no-store` on `/api/*`).

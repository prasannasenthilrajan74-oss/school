# Deployment & Billing Eligibility Guide

## 1. Platform Billing & Plan Check (Important Before Production)

### Vercel Plan Eligibility
- **Vercel Hobby ($0)**: Restricted strictly to **personal, non-commercial** projects under Vercel's Terms of Service. Institutional school websites operated by an organization or deployed by a commercial vendor generally **do not qualify** for the Hobby tier.
- **Recommended Production Option on Vercel**: **Vercel Pro (\$20/month per seat)** provides commercial/organizational eligibility, 1 TB bandwidth/month, and serverless execution for `/api/*`.
- **Zero-Cost Alternative**: If the school requires \$0 hosting without Hobby commercial restrictions, consider deploying static frontend assets on Firebase Hosting or Cloudflare Pages + Cloudflare Workers (after adapting `api/` handlers to Workers if moving off Vercel).

### Firebase Plan & MFA Pricing
- **Firebase Authentication (Email/Password)**: Free up to **50,000 Monthly Active Users (MAUs)** on Spark and Identity Platform tiers.
- **Multi-Factor Authentication (TOTP vs. SMS)**:
  - Enabling MFA in Firebase Authentication requires upgrading the project to **Firebase Auth with Identity Platform** (which requires linking a billing account / Blaze plan).
  - **TOTP Authenticator App MFA** (implemented in this application via `TotpMultiFactorGenerator`) incurs **\$0 per authentication/message** and remains within the 50,000 free MAU allowance.
  - **SMS MFA** is **not free** in production (~US \$0.07/SMS in India; 10 free test messages/day apply only to test numbers). Therefore, this system deliberately uses **TOTP MFA** for administrators to avoid ongoing SMS charges.
- **Cloud Firestore Free Quota**: Blaze plan preserves the free daily Spark allowances (50,000 reads, 20,000 writes, 20,000 deletes/day, 1 GiB storage), billing only beyond those limits. Set a Cloud Billing budget alert (e.g., \$5/month) immediately upon linking billing.

## 2. Step-by-Step Firebase Setup

1. Create a Firebase project in the Firebase Console (`console.firebase.google.com`).
2. Enable **Authentication → Sign-in method → Email/Password**.
3. Enable **Identity Platform / Multi-Factor Authentication → TOTP** (Authenticator app).
4. Create **Cloud Firestore** database in `asia-south1` (Mumbai) or nearest India region.
5. Deploy Firestore security rules and composite indexes:
   ```bash
   firebase deploy --only firestore:rules,firestore:indexes,storage
   ```
6. Enable **App Check** in Firebase Console (reCAPTCHA v3 provider) and register the production domain.
7. Provision the initial Administrator account:
   - Create the Admin user in Firebase Auth with a verified email (`emailVerified = true`).
   - Set custom claim `{ "role": "admin" }` via a one-time local Admin SDK bootstrap script and create `users/{uid}` with `{ uid, email, displayName, role: "admin", disabled: false, ... }`.
   - Have the Admin sign in at `/login` and enroll their TOTP Authenticator app on first login.

## 3. Vercel Deployment Steps

1. Connect the Git repository to a **Vercel Pro** project (Framework preset: `Vite`).
2. Configure all variables from `.env.example` in **Vercel Project → Settings → Environment Variables** (keeping `FIREBASE_ADMIN_*`, `CAPTCHA_SECRET_KEY`, `RATE_LIMIT_SALT`, and `ENFORCE_APP_CHECK=true` strictly server-side).
3. Deploy and verify:
   - `GET /api/health` returns `{ ok: true, firebaseAdminConfigured: true }`.
   - Public enquiry submission writes to `enquiries` and `enquiry_activity`.
   - Staff login accesses `/dashboard` with restricted permissions.
   - Admin login enforces verified email + TOTP MFA and grants user management & `.xlsx` export.

# Thiruvalluvar Vidhyashram Senior Secondary School — Website & Enquiry System

A React + Vite + TypeScript public website, Firebase-backed Admission Enquiry Management Portal, and restricted FAQ-only chatbot for **Thiruvalluvar Vidhyashram Senior Secondary School** (CBSE Affiliation No. 1931787, School Code 57418, Perungudi, OMR, Chennai – 600096).

---

## Key Features

### 1. Public School Website (`src/pages/public/`)
- **Pages**: Home (`/`), About (`/about`), Academics (`/academics`), Admissions (`/admissions`), Facilities (`/facilities`), Events & Activities (`/events`), Gallery (`/gallery`), Contact & Enquiry (`/contact`), CBSE Mandatory Public Disclosure (`/mandatory-disclosure`), and Privacy & Data Notice (`/privacy`).
- **Verified Data & Real Campus Photography**: Built from verified CBSE disclosures and official school records, paired with real campus, lab, sports, event, and official crest photography retrieved from Thiruvalluvar Vidhyashram's official channel (`@thiruvalluvarvidhyashram`) because `https://thiruvalluvarvidhyashram.school/` currently has an expired TLS certificate (`valid_to: 2026-09-28`).
- **Unified Enquiry Form (`EnquiryForm.tsx`)**: Validates Parent/Guardian Name, 10-digit Indian Mobile Number, Class Seeking Admission, Academic Year, Enquiry Message, and Mandatory Privacy Consent on both client and server (`POST /api/enquiries/submit`).

### 2. Firebase Backend & Admin/Staff Dashboard (`api/`, `src/pages/dashboard/`)
- **Admin Role**: Requires verified email + TOTP Multi-Factor Authentication (`TotpMultiFactorGenerator`). Full enquiry management, soft-delete/restore/permanent delete, duplicate review & merge approval (preserving both original IDs and activity logs), staff account creation/disable/password reset/deletion, configurable staff permissions policy, and Admin-only `.xlsx` Excel export.
- **Staff Role**: Email/password login (no MFA required). View active enquiries, inspect full activity history, add call remarks, and flag suspected duplicates. Status changes, detail edits, and follow-up dates remain disabled for staff until school administration confirms final permissions (`system_settings/staff_permissions`).
- **Security Controls**: Default-deny Firestore & Storage rules (`firebase/firestore.rules`), immutable `enquiry_activity` logs, rate limiting, honeypot, optional Firebase App Check & Turnstile/reCAPTCHA, and Excel formula-injection neutralization.

### 3. Restricted FAQ-Only Chatbot (`src/features/chatbot/`)
- Strictly local deterministic matching across verified school categories (no Gemini / external LLM APIs).
- Unknown or out-of-scope queries return a polite fallback linking directly to `/contact#enquiry-form` and school contact numbers.
- Chat history stays strictly in browser `sessionStorage` and clears when the tab session ends.

---

## Getting Started

1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Configure environment variables**:
   Copy `.env.example` to `.env.local` and fill in your Firebase Web config (`VITE_FIREBASE_*`) and server-only variables (`FIREBASE_ADMIN_*`, `RATE_LIMIT_SALT`, etc.).
3. **Run local frontend dev server**:
   ```bash
   npm run dev
   ```
4. **Run full local stack with Vercel serverless API routes** (requires Vercel CLI):
   ```bash
   npx vercel dev
   ```
5. **Typecheck, test, and build**:
   ```bash
   npm run typecheck
   npm test
   npm run build
   ```

---

## Documentation

- [Architecture Overview](docs/architecture.md)
- [Confirmed & Pending Decisions](docs/decisions.md)
- [Security Controls & Rules](docs/security.md)
- [Backup & Archival Strategy](docs/backup-strategy.md)
- [Deployment & Billing Eligibility](docs/deployment.md)
- [FAQ Content Template](docs/faq-content-template.md)
- [QA & Security Bug Report](docs/qa-bug-report.md)
- [Workstream Split](docs/agent-workstreams.md)

# System Architecture

## Overview

- **Public & Dashboard Frontend**: React 18 + Vite + TypeScript + React Router (`src/`), deployed on Vercel.
- **Database & Authentication**: Firebase Authentication (Email/Password + TOTP MFA for Admin) and Cloud Firestore.
- **Privileged Server Operations**: Vercel Serverless Functions (`api/`) using `firebase-admin` and `exceljs`.
- **Static Public Assets**: Version-controlled assets under `public/images/` (`school/`, `facilities/`, `events/`, `gallery/`), `public/documents/`, and `public/favicon/`.
- **FAQ Assistant**: Strictly local deterministic keyword/synonym matching (`src/features/chatbot/`) backed by `sessionStorage` only. No Gemini API or external LLM in Phase 1.

## Firestore Collections

| Collection | Purpose | Read Access | Write Access |
| :--- | :--- | :--- | :--- |
| `users/{uid}` | Staff/Admin role & disabled status (never stores passwords) | Admin (MFA) or self | Server Admin API only |
| `enquiries/{id}` | Admission enquiries, unique `enquiryCode`, merge links, soft-delete state | Admin (all) / Staff (active only) | Server API only |
| `enquiry_activity/{id}` | Immutable append-only audit log of every enquiry change | Admin / active Staff | Server API only (append-only) |
| `duplicate_reviews/{id}` | Pending/resolved duplicate flags awaiting Admin decision | Admin / active Staff | Server API only |
| `system_settings/staff_permissions` | Dynamic staff permission flags pending school confirmation | Admin / active Staff | Admin API only |
| `rate_limits/{bucket}` | Fixed-window hashed-IP/mobile abuse throttle buckets | Denied for all clients | Server API only |

## Folder Structure

- `src/app/` — Router and root application shell
- `src/components/` — Reusable UI primitives and public layout (`SiteHeader`, `SiteFooter`, `PlaceholderMedia`)
- `src/data/` — Verified institutional facts (`schoolInfo.ts`) and media manifest (`media.ts`)
- `src/features/auth/` — Auth context, types, and Admin user/policy panel
- `src/features/enquiries/` — Public `EnquiryForm`, validation, dashboard API client, detail/merge/export panels
- `src/features/chatbot/` — Approved FAQ knowledge base, matcher, `sessionStorage` wrapper, and widget
- `src/pages/` — Public pages, `/login`, and `/dashboard`
- `api/` — Vercel Serverless Functions and shared `_lib/` security & auth guards
- `firebase/` — Firestore security rules, composite indexes, and Storage rules
- `tests/` — Unit, integration, and security test suites (`vitest`)

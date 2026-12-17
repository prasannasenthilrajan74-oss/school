# Confirmed & Pending Product Decisions

## Confirmed Decisions

- Replace existing school website UI while preserving core public pages (`Home`, `About`, `Academics`, `Admissions`, `Facilities`, `Events`, `Gallery`, `Contact`, plus `CBSE Mandatory Disclosure` and `Privacy Notice`).
- Public content updates occur via repository updates and redeployment (Phase 1 is not a public CMS).
- Unified enquiry intake from the Homepage, Contact page, and FAQ Chatbot fallback into a single backend workflow (`/api/enquiries/submit`).
- Required enquiry fields: Parent/Guardian Name, 10-digit Indian Mobile Number, Class Seeking Admission, Academic Year, Enquiry Message, and Mandatory Privacy Consent.
- Roles: **Admin** and **Staff**; Admin creates, disables, resets passwords for, and deletes staff accounts without storing plaintext passwords in Firestore.
- Shared enquiry pool for staff (no enquiry assignment).
- Immutable activity history (`enquiry_activity`) records actor UID, display name, role, email, previous/new values, and timestamp.
- Enquiries are retained until manual admin soft deletion (`SOFT_DELETE` -> `RESTORE` / `PERMANENT_DELETE`).
- Duplicate enquiries are flagged for review (`duplicate_reviews`) and NEVER merged automatically; Admin approval links records while preserving both original IDs, remarks, and histories.
- FAQ Chatbot is strictly local and knowledge-base-only (no Gemini/external LLM); history lives exclusively in browser `sessionStorage`.
- Admin Excel (`.xlsx`) export excludes soft-deleted records by default, with an explicit opt-in checkbox to include them.
- Login requirements:
  - **Admin**: Verified email + TOTP Multi-Factor Authentication required (`email_verified == true` and `sign_in_second_factor != null`).
  - **Staff**: Email/password login without mandatory email verification or MFA.

## Pending School Decisions

1. **Staff Editing Permissions (Unresolved — Restricted by Default)**:
   - Whether staff members may change enquiry `status`, edit guardian/student details, or schedule follow-up dates has **not** been finalized by school leadership.
   - Until confirmed, `system_settings/staff_permissions` defaults to `false` for all three permissions and is enforced server-side in `api/enquiries/update.ts` (`403 STAFF_PERMISSION_RESTRICTED`).
   - Once decided, an Administrator can update these flags cleanly in the **Staff & Permissions** dashboard tab without code changes.
2. **Verified School Content & Photography**:
   - Approved campus photographs replacing illustrative placeholders in `public/images/`.
   - Current-year PDF circulars for `public/documents/` (CBSE Disclosure appendices, official 2026–2027 fee schedule, exact wing-wise student bell timings, and bus route sheets).

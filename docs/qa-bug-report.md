# QA & Security Bug Report

## Summary

Automated TypeScript checks, unit tests, integration tests, static security audits, and API authorization simulations were executed across the codebase. No bugs were concealed; every defect encountered during testing is documented below with its fix and retest outcome.

**Environment Limitation (Visual / Live Infrastructure)**:
- Automated Chrome DevTools inspection (`browser` subagent) was **blocked** because Google Chrome remote debugging (`DevToolsActivePort`) was not active on the workstation. Layout and responsive CSS grids were validated via CSS media-query review and JSDOM component integration tests, but **live desktop/mobile browser rendering must still be visually inspected by the reviewer** at `http://127.0.0.1:5173/`.
- Live Firebase Auth, Firestore Rules Emulator, and Vercel production deployment require school-supplied project credentials (`.env.local`) and were therefore verified through automated mocked API handler suites and static security rule assertions rather than live Firebase cloud calls.

---

## Bugs Found, Fixed & Retested

### BUG-01 — FAQ Chatbot Synonym Inflation Misclassified Kindergarten Fee Query
- **Severity**: Medium
- **Steps to Reproduce**: Query `matchFaqQuestion("What are the tuition charges for kindergarten?")`.
- **Expected Result**: Match `faq-academic-year-fees` (`academic_year` category).
- **Actual Result**: Matched `faq-classes-offered` (`classes`) because `"kindergarten"` expanded into 4 synonyms (`kindergarten`, `nursery`, `lkg`, `ukg`), awarding 10 points for a single word.
- **Fix Applied**: Updated `src/features/chatbot/matching/faqMatcher.ts` to score each unique base user token at most once per FAQ entry and added bidirectional fee/tuition synonyms.
- **Retest Result**: Passed in `tests/unit/chatbot.test.ts` (Vitest).

### BUG-02 — FAQ Chatbot Broad Keyword False Positives on Out-of-Scope Queries
- **Severity**: High (violated strict FAQ-only non-fabrication guarantee)
- **Steps to Reproduce**: Query `"What is the weather in Chennai tomorrow?"` or `"What is the canteen lunch menu next Tuesday?"`.
- **Expected Result**: Return `matched: false` and `UNKNOWN_FALLBACK_RESPONSE` directing the visitor to the admission enquiry form.
- **Actual Result**: Matched `faq-contact-location` (due to standalone `"chennai"` keyword reaching `MIN_MATCH_SCORE`) and `faq-facilities` (due to standalone `"canteen"`).
- **Fix Applied**: Scoped keywords in `src/features/chatbot/knowledge-base/faqData.ts`, introduced `OUT_OF_SCOPE_TERMS` rejection + multi-concept/singleton qualification + raised `MIN_MATCH_SCORE` to `4.5` in `faqMatcher.ts`.
- **Retest Result**: Passed in `tests/unit/chatbot.test.ts` and `tests/integration/publicUi.test.tsx`.

### BUG-03 — Missing `lucide-react` `Youtube` Icon Export
- **Severity**: Medium (build failure)
- **Steps to Reproduce**: Run `npm run typecheck` with `import { Youtube } from "lucide-react"` in `SiteFooter.tsx` and `ContactPage.tsx`.
- **Expected Result**: Clean TypeScript compilation.
- **Actual Result**: `TS2305: Module '"lucide-react"' has no exported member 'Youtube'`.
- **Fix Applied**: Replaced with `ExternalLink` from `lucide-react`.
- **Retest Result**: Passed (`npm run typecheck` and `npm run build` exit 0).

### BUG-04 — Missing `ImportMeta.env` Types (`src/vite-env.d.ts`) & Incorrect `getAppCheckToken` Import
- **Severity**: Medium (build failure)
- **Steps to Reproduce**: Run `npm run typecheck` after implementing `src/lib/firebase/client.ts`.
- **Expected Result**: Clean typecheck of Vite env vars and Firebase App Check SDK.
- **Actual Result**: `TS2339: Property 'env' does not exist on type 'ImportMeta'` and `TS2724: '"firebase/app-check"' has no exported member named 'getAppCheckToken'`.
- **Fix Applied**: Created `src/vite-env.d.ts` and updated `client.ts` to use `getToken` from `firebase/app-check`.
- **Retest Result**: Passed (`npm run typecheck` exit 0).

### BUG-05 — Automated Duplicate Detector Logged `actorRole: "admin"`
- **Severity**: Low (audit log semantic accuracy)
- **Steps to Reproduce**: Submit duplicate enquiry in `api/enquiries/submit.ts` and inspect generated `DUPLICATE_FLAGGED` activity record.
- **Expected Result**: Automated system flag attributed to `actorRole: "system"` rather than a human administrator.
- **Actual Result**: Initial draft attributed `actorRole: "admin"`.
- **Fix Applied**: Added `"system"` to `EnquiryActivityRecord["actorRole"]` and updated `api/enquiries/submit.ts` to emit `actorRole: "system"`.
- **Retest Result**: Verified in `api/enquiries/submit.ts` & `npm run typecheck`.

### BUG-06 — `authGuard.ts` Checked `userRecord.emailVerified` Without Checking `decoded.email_verified`
- **Severity**: Medium (security hardening)
- **Steps to Reproduce**: Present an ID token whose `email_verified` claim is `false` even if `userRecord` cached state differs.
- **Expected Result**: Reject unverified admin ID tokens with `403 ADMIN_EMAIL_UNVERIFIED`.
- **Actual Result**: Evaluated only `userRecord.emailVerified`.
- **Fix Applied**: Required `Boolean(userRecord.emailVerified && decoded.email_verified)` in `api/_lib/authGuard.ts`.
- **Retest Result**: Passed in `tests/security/apiAuthorization.test.ts`.

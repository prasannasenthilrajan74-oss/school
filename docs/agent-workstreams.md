# Four workstreams

## 1. UI/UX
Owns public pages, responsive design system, reusable components, contact form presentation, chatbot presentation, and dashboard shell. First review deliverable: public homepage and shared navigation.

## 2. Backend
Owns Firebase Auth integration, Firestore data model, enquiry APIs, staff/admin account operations, activity events, duplicate review/merge workflow, and admin-only XLSX export.

## 3. Chatbot
Owns the approved FAQ dataset, strict intent/keyword matching, unknown-answer fallback, and sessionStorage-only chat history. No Gemini API in Phase 1.

## 4. Security and QA
Owns threat modelling, Firestore rules, server-side authorization, App Check, CAPTCHA verification, rate limiting, audit-log integrity, and automated tests.

## Integration contract
All workstreams agree on TypeScript types, route names, data contracts, and authorization rules before integration. Security review is continuous, not a final-only step.

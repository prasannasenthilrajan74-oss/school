# Approved FAQ Content Template & Administration Guide

All answers in `src/features/chatbot/knowledge-base/faqData.ts` must be strictly school-verified.
Never infer or invent school policies, admission dates, fee changes, bus stops, or eligibility rules.

## Entry Schema (`FaqEntry`)

- `id`: Stable identifier (e.g. `faq-admissions-process`)
- `category`: `admissions` | `classes` | `academic_year` | `facilities` | `timings` | `transport` | `contact` | `general`
- `question`: Canonical question
- `aliases`: Approved alternate phrasings
- `keywords`: Domain keywords for deterministic matching
- `answer`: Exact school-approved answer text
- `followUpSuggestions`: Optional array of follow-up questions
- `actionLink`: Optional internal link (such as `/contact#enquiry-form`)
- `lastReviewed`: ISO date (`YYYY-MM-DD`)
- `approvedBy`: Content owner who verified the answer

## Categories Requiring School Verification Before Launch

1. **Bell Timings (`faq-timings`)**: Add grade-wise morning arrival and afternoon dismissal timings once approved by the Principal's office.
2. **Current-Year Fee Schedule (`faq-academic-year-fees`)**: Replace the historical reference figures once the 2026–2027 / 2027–2028 fee circular is approved.
3. **Transport Bus Routes (`faq-transport`)**: Add approved corridor list once published by the school transport desk.
4. **Age Cut-off Criteria (`faq-admissions-process`)**: Add exact CBSE / state entry age cut-off dates once signed off.

import {
  SCHOOL_FAQ_ENTRIES,
  UNKNOWN_FALLBACK_RESPONSE,
  type FaqCategory,
  type FaqEntry,
} from "../knowledge-base/faqData";

const STOP_WORDS = new Set([
  "a",
  "an",
  "the",
  "is",
  "are",
  "was",
  "were",
  "be",
  "to",
  "of",
  "for",
  "in",
  "on",
  "at",
  "by",
  "with",
  "and",
  "or",
  "do",
  "does",
  "did",
  "can",
  "could",
  "will",
  "would",
  "should",
  "what",
  "which",
  "how",
  "tell",
  "me",
  "about",
  "school",
  "thiruvalluvar",
  "vidhyashram",
  "please",
  "your",
  "you",
  "there",
  "have",
  "has",
  "i",
  "we",
  "my",
  "next",
  "tomorrow",
  "today",
]);

const SYNONYM_MAP: Record<string, string[]> = {
  fee: ["fees", "tuition", "cost", "charges", "payment"],
  fees: ["fee", "tuition", "cost", "charges"],
  tuition: ["fee", "fees", "charges", "cost"],
  charges: ["fee", "fees", "tuition", "cost"],
  bus: ["transport", "buses", "van", "pickup", "drop", "gps"],
  transport: ["bus", "gps", "routes"],
  timing: ["timings", "hours", "schedule", "time", "when"],
  timings: ["timing", "hours", "schedule", "time", "when"],
  hours: ["timing", "timings", "schedule", "open", "when"],
  when: ["timing", "timings", "hours", "schedule"],
  where: ["location", "address", "located"],
  located: ["location", "address", "where"],
  kg: ["kindergarten", "nursery", "lkg", "ukg"],
  kindergarten: ["nursery", "lkg", "ukg", "kg"],
  grade: ["class", "classes", "grades", "standard"],
  grades: ["class", "classes", "grade", "standard"],
  class: ["classes", "grades", "grade", "standard"],
  classes: ["class", "grades", "grade", "streams"],
  vr: ["virtual", "reality", "robotics", "smart"],
  address: ["location", "where", "located"],
  phone: ["contact", "call", "number", "mobile", "email"],
  contact: ["phone", "call", "email", "address", "location"],
  apply: ["admission", "admissions", "enquiry", "enquire", "join"],
  admission: ["admissions", "apply", "enquiry", "documents"],
  head: ["principal", "correspondent", "leadership"],
};

/**
 * Broad context terms (like city names or single facility nouns) receive lower weight
 * so out-of-scope queries ("weather in Chennai", "canteen lunch menu") cannot clear
 * the confidence threshold without an approved school topic/intent match.
 */
const LOW_INTENT_CONTEXT_TERMS = new Set([
  "chennai",
  "omr",
  "perungudi",
  "thoraipakkam",
  "canteen",
  "open",
  "morning",
  "year",
  "2026",
  "2027",
  "2028",
]);

/**
 * High-signal intent terms clearly pointing to a specific school FAQ topic.
 */
const HIGH_INTENT_TERMS = new Set([
  "cbse",
  "affiliation",
  "1931787",
  "57418",
  "principal",
  "correspondent",
  "trust",
  "classes",
  "grades",
  "streams",
  "science",
  "commerce",
  "admission",
  "admissions",
  "apply",
  "enquiry",
  "documents",
  "fee",
  "fees",
  "tuition",
  "charges",
  "facilities",
  "facility",
  "vr",
  "robotics",
  "library",
  "football",
  "turf",
  "labs",
  "transport",
  "bus",
  "gps",
  "timings",
  "timing",
  "hours",
  "address",
  "location",
  "located",
  "contact",
  "phone",
  "email",
  "where",
]);

export interface FaqMatchResult {
  matched: boolean;
  entry: FaqEntry | null;
  category: FaqCategory | "unknown";
  confidence: number;
  answer: string;
  followUpSuggestions: string[];
  actionLink?: { label: string; to: string };
}

function tokenizeClean(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((token) => token.length > 0 && !STOP_WORDS.has(token));
}

export function normalizeQueryTokens(text: string): string[] {
  const cleaned = tokenizeClean(text);
  const expanded = new Set<string>(cleaned);
  for (const token of cleaned) {
    const syns = SYNONYM_MAP[token];
    if (syns) {
      for (const s of syns) expanded.add(s);
    }
  }
  return Array.from(expanded);
}

function hasWholePhrase(haystack: string, phrase: string): boolean {
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`\\b${escaped}\\b`, "i").test(haystack);
}

const MIN_MATCH_SCORE = 5;

export function matchFaqQuestion(rawQuery: string): FaqMatchResult {
  const trimmed = rawQuery.trim();
  if (trimmed.length < 2) {
    return {
      matched: false,
      entry: null,
      category: "unknown",
      confidence: 0,
      answer: UNKNOWN_FALLBACK_RESPONSE,
      followUpSuggestions: [
        "What classes and streams are offered?",
        "How do I submit an admission enquiry?",
      ],
      actionLink: { label: "Open Admission Enquiry Form", to: "/contact#enquiry-form" },
    };
  }

  const normalizedPhrase = trimmed
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const rawTokens = tokenizeClean(trimmed);
  const tokenGroups = rawTokens.map((token) => ({
    raw: token,
    variants: new Set([token, ...(SYNONYM_MAP[token] || [])]),
  }));

  let bestEntry: FaqEntry | null = null;
  let bestScore = 0;

  for (const entry of SCHOOL_FAQ_ENTRIES) {
    let score = 0;
    const entryQuestionTokens = new Set(tokenizeClean(entry.question));
    const entryKeywordSet = new Set(entry.keywords);

    // 1. Approved alias phrase match (strongest intent signal)
    for (const alias of entry.aliases) {
      if (hasWholePhrase(normalizedPhrase, alias)) {
        score += 7;
        break;
      }
    }

    // 2. Multi-word keyword phrase match
    for (const kw of entry.keywords) {
      if (kw.includes(" ") && hasWholePhrase(normalizedPhrase, kw)) {
        score += 4.5;
      }
    }

    // 3. Per-user-concept scoring (each user token scores at most once per entry, avoiding synonym inflation)
    for (const group of tokenGroups) {
      let matchedVariant: string | null = null;
      if (entryKeywordSet.has(group.raw)) {
        matchedVariant = group.raw;
      } else {
        for (const variant of group.variants) {
          if (entryKeywordSet.has(variant)) {
            matchedVariant = variant;
            break;
          }
        }
      }

      if (matchedVariant) {
        if (LOW_INTENT_CONTEXT_TERMS.has(group.raw)) {
          score += 1.5;
        } else if (HIGH_INTENT_TERMS.has(group.raw) || HIGH_INTENT_TERMS.has(matchedVariant)) {
          score += group.raw === matchedVariant ? 4 : 3.5;
        } else {
          score += group.raw === matchedVariant ? 2.5 : 2;
        }
      } else if (entryQuestionTokens.has(group.raw)) {
        score += 1.5;
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestEntry = entry;
    }
  }

  if (!bestEntry || bestScore < MIN_MATCH_SCORE) {
    return {
      matched: false,
      entry: null,
      category: "unknown",
      confidence: bestScore,
      answer: UNKNOWN_FALLBACK_RESPONSE,
      followUpSuggestions: [
        "What classes and streams are offered?",
        "What are the office hours?",
        "Where is the school located?",
      ],
      actionLink: { label: "Submit an Admission Enquiry", to: "/contact#enquiry-form" },
    };
  }

  return {
    matched: true,
    entry: bestEntry,
    category: bestEntry.category,
    confidence: bestScore,
    answer: bestEntry.answer,
    followUpSuggestions: bestEntry.followUpSuggestions || [],
    actionLink: bestEntry.actionLink,
  };
}

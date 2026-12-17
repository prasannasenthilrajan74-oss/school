import crypto from "node:crypto";
import type { VercelRequest } from "@vercel/node";
import type { Firestore } from "firebase-admin/firestore";
import { getAdminAppCheck, isFirebaseAdminConfigured } from "./firebaseAdmin";

export const ALLOWED_CLASSES = [
  "Nursery",
  "LKG",
  "UKG",
  "Class I",
  "Class II",
  "Class III",
  "Class IV",
  "Class V",
  "Class VI",
  "Class VII",
  "Class VIII",
  "Class IX",
  "Class X",
  "Class XI (Science)",
  "Class XI (Commerce)",
  "Class XII",
] as const;

export const ALLOWED_ACADEMIC_YEARS = ["2026–2027", "2027–2028"] as const;
export const ALLOWED_SOURCES = [
  "CONTACT_PAGE",
  "HOMEPAGE_SECTION",
  "CHATBOT_FALLBACK",
] as const;

export const ALLOWED_STATUSES = [
  "NEW",
  "CONTACTED",
  "IN_PROGRESS",
  "VISIT_SCHEDULED",
  "ADMITTED",
  "CLOSED",
] as const;

const HTML_OR_SCRIPT_PATTERN = /<[^>]*>|javascript:|on\w+\s*=/i;

export function sanitizePlainText(input: unknown, maxLength: number): string {
  if (typeof input !== "string") return "";
  return input
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

export function normalizeIndianMobile(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith("0")) {
    return digits.slice(1);
  }
  return digits;
}

export function isValidIndianMobile(raw: string): boolean {
  return /^[6-9]\d{9}$/.test(normalizeIndianMobile(raw));
}

export interface ValidatedEnquiryInput {
  guardianName: string;
  mobileNumber: string;
  normalizedMobile: string;
  classApplyingFor: string;
  academicYear: string;
  message: string;
  privacyConsent: true;
  source: (typeof ALLOWED_SOURCES)[number];
  captchaToken?: string;
}

export function validateServerEnquiryPayload(body: unknown): {
  ok: true;
  data: ValidatedEnquiryInput;
} | {
  ok: false;
  error: string;
} {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Invalid request payload." };
  }

  const record = body as Record<string, unknown>;

  if (typeof record.websiteHoneypot === "string" && record.websiteHoneypot.trim().length > 0) {
    return { ok: false, error: "Spam protection triggered." };
  }

  const guardianName = sanitizePlainText(record.guardianName, 100);
  if (guardianName.length < 2 || HTML_OR_SCRIPT_PATTERN.test(guardianName)) {
    return { ok: false, error: "Invalid parent/guardian name." };
  }

  const rawMobile = sanitizePlainText(record.mobileNumber, 20);
  const normalizedMobile = normalizeIndianMobile(rawMobile);
  if (!/^[6-9]\d{9}$/.test(normalizedMobile)) {
    return {
      ok: false,
      error: "Please enter a valid 10-digit Indian mobile number.",
    };
  }

  const classApplyingFor = sanitizePlainText(record.classApplyingFor, 40);
  if (!ALLOWED_CLASSES.includes(classApplyingFor as (typeof ALLOWED_CLASSES)[number])) {
    return { ok: false, error: "Please select a valid class seeking admission." };
  }

  const academicYear = sanitizePlainText(record.academicYear, 20);
  if (
    !ALLOWED_ACADEMIC_YEARS.includes(
      academicYear as (typeof ALLOWED_ACADEMIC_YEARS)[number]
    )
  ) {
    return { ok: false, error: "Please select a valid academic year." };
  }

  const message = sanitizePlainText(record.message, 1500);
  if (message.length < 10 || HTML_OR_SCRIPT_PATTERN.test(message)) {
    return {
      ok: false,
      error:
        "Please provide an enquiry message between 10 and 1500 plain-text characters.",
    };
  }

  if (record.privacyConsent !== true) {
    return {
      ok: false,
      error: "Mandatory privacy consent must be accepted before submitting.",
    };
  }

  const source =
    typeof record.source === "string" &&
    ALLOWED_SOURCES.includes(record.source as (typeof ALLOWED_SOURCES)[number])
      ? (record.source as (typeof ALLOWED_SOURCES)[number])
      : "CONTACT_PAGE";

  const captchaToken =
    typeof record.captchaToken === "string" ? record.captchaToken.trim() : undefined;

  return {
    ok: true,
    data: {
      guardianName,
      mobileNumber: `+91 ${normalizedMobile}`,
      normalizedMobile,
      classApplyingFor,
      academicYear,
      message,
      privacyConsent: true,
      source,
      captchaToken,
    },
  };
}

export function getClientIp(req: VercelRequest): string {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.length > 0) {
    return forwarded.split(",")[0].trim();
  }
  if (Array.isArray(forwarded) && forwarded.length > 0) {
    return forwarded[0].trim();
  }
  return req.socket?.remoteAddress || "unknown";
}

export function hashIdentifier(raw: string): string {
  const salt = process.env.RATE_LIMIT_SALT || "tvs-enquiry-rate-limit";
  return crypto.createHash("sha256").update(`${salt}:${raw}`).digest("hex").slice(0, 32);
}

/**
 * In-memory fast burst limiter paired with durable Firestore fixed-window rate limiter.
 */
const memoryRateMap = new Map<string, { count: number; resetAt: number }>();

export async function checkRateLimit(
  db: Firestore | null,
  key: string,
  maxRequests: number,
  windowMs: number
): Promise<{ allowed: boolean; retryAfterSeconds: number }> {
  const now = Date.now();
  const existingMem = memoryRateMap.get(key);
  if (existingMem && existingMem.resetAt > now) {
    if (existingMem.count >= maxRequests) {
      return {
        allowed: false,
        retryAfterSeconds: Math.max(1, Math.ceil((existingMem.resetAt - now) / 1000)),
      };
    }
    existingMem.count += 1;
  } else {
    memoryRateMap.set(key, { count: 1, resetAt: now + windowMs });
  }

  if (!db) {
    return { allowed: true, retryAfterSeconds: 0 };
  }

  const windowBucket = Math.floor(now / windowMs);
  const docRef = db.collection("rate_limits").doc(`${key}_${windowBucket}`);

  const result = await db.runTransaction(async (tx) => {
    const snap = await tx.get(docRef);
    const currentCount = snap.exists ? Number(snap.data()?.count || 0) : 0;
    if (currentCount >= maxRequests) {
      const nextReset = (windowBucket + 1) * windowMs;
      return {
        allowed: false,
        retryAfterSeconds: Math.max(1, Math.ceil((nextReset - now) / 1000)),
      };
    }
    tx.set(
      docRef,
      {
        count: currentCount + 1,
        expiresAt: new Date((windowBucket + 2) * windowMs).toISOString(),
        updatedAt: new Date(now).toISOString(),
      },
      { merge: true }
    );
    return { allowed: true, retryAfterSeconds: 0 };
  });

  return result;
}

export async function verifyCaptchaIfConfigured(
  token: string | undefined,
  remoteIp: string
): Promise<{ ok: boolean; reason?: string }> {
  const secret = process.env.CAPTCHA_SECRET_KEY;
  if (!secret) {
    return { ok: true };
  }

  if (!token) {
    return { ok: false, reason: "CAPTCHA verification token is required." };
  }

  const provider = (process.env.CAPTCHA_PROVIDER || "turnstile").toLowerCase();
  const verifyUrl =
    provider === "recaptcha"
      ? "https://www.google.com/recaptcha/api/siteverify"
      : "https://challenges.cloudflare.com/turnstile/v0/siteverify";

  const params = new URLSearchParams({
    secret,
    response: token,
    remoteip: remoteIp,
  });

  const resp = await fetch(verifyUrl, {
    method: "POST",
    body: params,
  });

  if (!resp.ok) {
    return { ok: false, reason: "CAPTCHA verification service unreachable." };
  }

  const data = (await resp.json()) as { success?: boolean; score?: number };
  if (!data.success) {
    return { ok: false, reason: "CAPTCHA challenge failed." };
  }

  if (typeof data.score === "number" && data.score < 0.5) {
    return { ok: false, reason: "Automated submission detected by CAPTCHA score." };
  }

  return { ok: true };
}

export async function verifyAppCheckIfEnforced(req: VercelRequest): Promise<boolean> {
  if (process.env.ENFORCE_APP_CHECK !== "true") {
    return true;
  }
  if (!isFirebaseAdminConfigured()) {
    return false;
  }
  const appCheckToken = req.headers["x-firebase-appcheck"];
  if (typeof appCheckToken !== "string" || !appCheckToken.trim()) {
    return false;
  }
  try {
    await getAdminAppCheck().verifyToken(appCheckToken);
    return true;
  } catch {
    return false;
  }
}

/**
 * Neutralizes spreadsheet formula injection (=, +, -, @, tab, CR) before XLSX export.
 */
export function neutralizeSpreadsheetCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  const str = String(value);
  if (/^[=+\-@\t\r]/.test(str)) {
    return `'${str}`;
  }
  return str;
}

export function generateEnquiryCode(): string {
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `TVS-${year}-${suffix}`;
}

import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getAdminDb, isFirebaseAdminConfigured } from "../_lib/firebaseAdmin";
import {
  checkRateLimit,
  generateEnquiryCode,
  getClientIp,
  hashIdentifier,
  validateServerEnquiryPayload,
  verifyAppCheckIfEnforced,
  verifyCaptchaIfConfigured,
} from "../_lib/security";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, message: "Method not allowed." });
  }

  if (!isFirebaseAdminConfigured()) {
    return res.status(503).json({
      ok: false,
      error: "BACKEND_UNCONFIGURED",
      message:
        "Enquiry submission service is not yet configured with Firebase credentials. Please call +91 96261 37777 or email admin@thiruvalluvarvidhyashram.school.",
    });
  }

  const appCheckOk = await verifyAppCheckIfEnforced(req);
  if (!appCheckOk) {
    return res.status(403).json({
      ok: false,
      error: "APP_CHECK_FAILED",
      message: "App verification failed. Please reload the page and try again.",
    });
  }

  const clientIp = getClientIp(req);
  const ipHash = hashIdentifier(clientIp);
  const db = getAdminDb();

  const rateLimit = await checkRateLimit(db, `enquiry_ip_${ipHash}`, 5, 15 * 60 * 1000);
  if (!rateLimit.allowed) {
    res.setHeader("Retry-After", String(rateLimit.retryAfterSeconds));
    return res.status(429).json({
      ok: false,
      error: "RATE_LIMITED",
      message:
        "Too many enquiry submissions from this connection. Please wait a few minutes or call our admissions office.",
    });
  }

  const validation = validateServerEnquiryPayload(req.body);
  if (!validation.ok) {
    return res.status(400).json({
      ok: false,
      error: "VALIDATION_ERROR",
      message: validation.error,
    });
  }

  const data = validation.data;
  const captchaCheck = await verifyCaptchaIfConfigured(data.captchaToken, clientIp);
  if (!captchaCheck.ok) {
    return res.status(400).json({
      ok: false,
      error: "CAPTCHA_FAILED",
      message: captchaCheck.reason || "CAPTCHA verification failed.",
    });
  }

  // Per-mobile burst protection (max 3 per hour per mobile number)
  const mobileRateLimit = await checkRateLimit(
    db,
    `enquiry_mobile_${hashIdentifier(data.normalizedMobile)}`,
    3,
    60 * 60 * 1000
  );
  if (!mobileRateLimit.allowed) {
    return res.status(429).json({
      ok: false,
      error: "DUPLICATE_SUBMISSION_THROTTLED",
      message:
        "Multiple recent enquiries were received for this mobile number. Please wait before submitting again or contact the admissions office.",
    });
  }

  const now = new Date().toISOString();
  const enquiryRef = db.collection("enquiries").doc();
  const enquiryCode = generateEnquiryCode();

  // Check for possible duplicate active enquiries (flag only, NEVER auto-merge)
  const existingMatchesSnap = await db
    .collection("enquiries")
    .where("normalizedMobile", "==", data.normalizedMobile)
    .where("isDeleted", "==", false)
    .limit(5)
    .get();

  const matchingIds = existingMatchesSnap.docs.map((doc) => doc.id);
  const batch = db.batch();

  batch.set(enquiryRef, {
    id: enquiryRef.id,
    enquiryCode,
    guardianName: data.guardianName,
    mobileNumber: data.mobileNumber,
    normalizedMobile: data.normalizedMobile,
    classApplyingFor: data.classApplyingFor,
    academicYear: data.academicYear,
    message: data.message,
    privacyConsent: true,
    consentTimestamp: now,
    source: data.source,
    status: "NEW",
    followUpDate: null,
    remarksSummary: "",
    possibleDuplicateOf: matchingIds,
    duplicateFlaggedBy: matchingIds.length > 0 ? "SYSTEM_DUPLICATE_DETECTOR" : null,
    duplicateFlaggedAt: matchingIds.length > 0 ? now : null,
    mergedIntoId: null,
    mergedFromIds: [],
    isDeleted: false,
    deletedAt: null,
    deletedBy: null,
    createdAt: now,
    updatedAt: now,
    lastUpdatedBy: "Public Intake Form",
  });

  const createdActivityRef = db.collection("enquiry_activity").doc();
  batch.set(createdActivityRef, {
    id: createdActivityRef.id,
    enquiryId: enquiryRef.id,
    enquiryCode,
    action: "CREATED",
    fieldChanged: null,
    previousValue: null,
    newValue: `${data.classApplyingFor} (${data.academicYear})`,
    note: `Submitted via ${data.source}`,
    actorUid: "public",
    actorEmail: "public-form@thiruvalluvarvidhyashram.school",
    actorName: data.guardianName,
    actorRole: "public_applicant",
    timestamp: now,
  });

  for (const existingDoc of existingMatchesSnap.docs) {
    const existingData = existingDoc.data();
    const reviewRef = db.collection("duplicate_reviews").doc();
    batch.set(reviewRef, {
      id: reviewRef.id,
      primaryEnquiryId: existingDoc.id,
      duplicateEnquiryId: enquiryRef.id,
      primaryEnquiryCode: String(existingData.enquiryCode || existingDoc.id),
      duplicateEnquiryCode: enquiryCode,
      matchReason: `Matching mobile number (${data.mobileNumber}) across active enquiries`,
      status: "PENDING",
      flaggedByUid: "system",
      flaggedByName: "Automated Duplicate Detector",
      flaggedAt: now,
      reviewedByUid: null,
      reviewedByName: null,
      reviewedAt: null,
      resolutionNotes: null,
    });

    const dupActivityRef = db.collection("enquiry_activity").doc();
    batch.set(dupActivityRef, {
      id: dupActivityRef.id,
      enquiryId: enquiryRef.id,
      enquiryCode,
      action: "DUPLICATE_FLAGGED",
      fieldChanged: "possibleDuplicateOf",
      previousValue: null,
      newValue: String(existingData.enquiryCode || existingDoc.id),
      note: "Possible duplicate flagged for admin review; original records preserved.",
      actorUid: "system",
      actorEmail: "system@thiruvalluvarvidhyashram.school",
      actorName: "Automated Duplicate Detector",
      actorRole: "system",
      timestamp: now,
    });
  }

  await batch.commit();

  return res.status(201).json({
    ok: true,
    enquiryId: enquiryRef.id,
    enquiryCode,
    possibleDuplicateDetected: matchingIds.length > 0,
    message:
      "Thank you. Your enquiry has been recorded by the admissions desk. Please save your reference ID for follow-up.",
  });
}

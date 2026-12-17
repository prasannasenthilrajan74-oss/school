import type { VercelRequest, VercelResponse } from "@vercel/node";
import { authenticateRequest } from "../_lib/authGuard";
import { getAdminDb } from "../_lib/firebaseAdmin";
import { sanitizePlainText } from "../_lib/security";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, message: "Method not allowed." });
  }

  const actor = await authenticateRequest(req, res, { requireAdmin: true });
  if (!actor) return;

  const body = (req.body || {}) as Record<string, unknown>;
  const reviewId = typeof body.reviewId === "string" ? body.reviewId.trim() : "";
  const decision = typeof body.decision === "string" ? body.decision.trim() : "";
  const resolutionNotes = sanitizePlainText(body.resolutionNotes, 500);

  if (!reviewId || (decision !== "APPROVE_MERGE" && decision !== "DISMISS")) {
    return res.status(400).json({
      ok: false,
      message: "Provide reviewId and decision (APPROVE_MERGE or DISMISS).",
    });
  }

  const db = getAdminDb();
  const reviewRef = db.collection("duplicate_reviews").doc(reviewId);
  const reviewSnap = await reviewRef.get();

  if (!reviewSnap.exists) {
    return res.status(404).json({ ok: false, message: "Duplicate review record not found." });
  }

  const review = reviewSnap.data()!;
  if (review.status !== "PENDING") {
    return res.status(400).json({
      ok: false,
      message: `Duplicate review is already resolved (${review.status}).`,
    });
  }

  const now = new Date().toISOString();
  const batch = db.batch();

  if (decision === "DISMISS") {
    batch.update(reviewRef, {
      status: "DISMISSED",
      reviewedByUid: actor.uid,
      reviewedByName: actor.displayName,
      reviewedAt: now,
      resolutionNotes: resolutionNotes || "Confirmed distinct enquiries by administrator",
    });

    const actRef = db.collection("enquiry_activity").doc();
    batch.set(actRef, {
      id: actRef.id,
      enquiryId: String(review.duplicateEnquiryId),
      enquiryCode: String(review.duplicateEnquiryCode),
      action: "DUPLICATE_DISMISSED",
      fieldChanged: "duplicate_reviews",
      previousValue: "PENDING",
      newValue: "DISMISSED",
      note:
        resolutionNotes ||
        `Duplicate flag against ${review.primaryEnquiryCode} dismissed.`,
      actorUid: actor.uid,
      actorEmail: actor.email,
      actorName: actor.displayName,
      actorRole: actor.role,
      timestamp: now,
    });

    await batch.commit();
    return res.status(200).json({ ok: true, message: "Duplicate flag dismissed." });
  }

  // APPROVE_MERGE: Preserve BOTH original enquiry IDs, records, remarks, and activity logs!
  const primaryId = String(review.primaryEnquiryId);
  const duplicateId = String(review.duplicateEnquiryId);
  if (primaryId === duplicateId) {
    return res.status(400).json({
      ok: false,
      message: "Cannot merge an enquiry into itself.",
    });
  }

  const [primarySnap, duplicateSnap] = await Promise.all([
    db.collection("enquiries").doc(primaryId).get(),
    db.collection("enquiries").doc(duplicateId).get(),
  ]);

  if (!primarySnap.exists || !duplicateSnap.exists) {
    return res.status(404).json({
      ok: false,
      message: "One or both original enquiries no longer exist.",
    });
  }

  const primaryData = primarySnap.data()!;
  const duplicateData = duplicateSnap.data()!;

  const existingMergedFrom = Array.isArray(primaryData.mergedFromIds)
    ? (primaryData.mergedFromIds as string[])
    : [];
  const nextMergedFrom = existingMergedFrom.includes(duplicateId)
    ? existingMergedFrom
    : [...existingMergedFrom, duplicateId];

  const primaryCode = String(primaryData.enquiryCode || primaryId);
  const duplicateCode = String(duplicateData.enquiryCode || duplicateId);

  batch.update(primarySnap.ref, {
    mergedFromIds: nextMergedFrom,
    updatedAt: now,
    lastUpdatedBy: actor.displayName,
  });

  // Preserve secondary enquiry record, ID, remarks, and history; mark traceable merge link.
  batch.update(duplicateSnap.ref, {
    mergedIntoId: primaryId,
    updatedAt: now,
    lastUpdatedBy: actor.displayName,
  });

  batch.update(reviewRef, {
    status: "APPROVED_MERGED",
    reviewedByUid: actor.uid,
    reviewedByName: actor.displayName,
    reviewedAt: now,
    resolutionNotes:
      resolutionNotes ||
      `Merged ${duplicateCode} under ${primaryCode} while preserving both original records.`,
  });

  const primaryActivityRef = db.collection("enquiry_activity").doc();
  batch.set(primaryActivityRef, {
    id: primaryActivityRef.id,
    enquiryId: primaryId,
    enquiryCode: primaryCode,
    action: "DUPLICATE_MERGED",
    fieldChanged: "mergedFromIds",
    previousValue: null,
    newValue: duplicateCode,
    note: `Linked duplicate ${duplicateCode} (${duplicateId}). Both records and histories preserved. ${resolutionNotes}`.trim(),
    actorUid: actor.uid,
    actorEmail: actor.email,
    actorName: actor.displayName,
    actorRole: actor.role,
    timestamp: now,
  });

  const duplicateActivityRef = db.collection("enquiry_activity").doc();
  batch.set(duplicateActivityRef, {
    id: duplicateActivityRef.id,
    enquiryId: duplicateId,
    enquiryCode: duplicateCode,
    action: "DUPLICATE_MERGED",
    fieldChanged: "mergedIntoId",
    previousValue: null,
    newValue: primaryCode,
    note: `Merged into primary enquiry ${primaryCode} (${primaryId}) by administrator; original record & history retained. ${resolutionNotes}`.trim(),
    actorUid: actor.uid,
    actorEmail: actor.email,
    actorName: actor.displayName,
    actorRole: actor.role,
    timestamp: now,
  });

  await batch.commit();
  return res.status(200).json({
    ok: true,
    message: `Merge approved. Both ${primaryCode} and ${duplicateCode} remain preserved with traceable merge logs.`,
  });
}

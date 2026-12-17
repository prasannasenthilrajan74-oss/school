import type { VercelRequest, VercelResponse } from "@vercel/node";
import { authenticateRequest, getStaffPermissionsPolicy } from "../_lib/authGuard";
import { getAdminDb } from "../_lib/firebaseAdmin";
import {
  ALLOWED_ACADEMIC_YEARS,
  ALLOWED_CLASSES,
  ALLOWED_STATUSES,
  isValidIndianMobile,
  normalizeIndianMobile,
  sanitizePlainText,
} from "../_lib/security";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, message: "Method not allowed." });
  }

  const actor = await authenticateRequest(req, res);
  if (!actor) return;

  const body = (req.body || {}) as Record<string, unknown>;
  const enquiryId = typeof body.enquiryId === "string" ? body.enquiryId.trim() : "";
  const action = typeof body.action === "string" ? body.action.trim() : "";

  if (!enquiryId || !action) {
    return res.status(400).json({
      ok: false,
      message: "Missing enquiryId or action.",
    });
  }

  const db = getAdminDb();
  const enquiryRef = db.collection("enquiries").doc(enquiryId);
  const enquirySnap = await enquiryRef.get();

  if (!enquirySnap.exists) {
    return res.status(404).json({ ok: false, message: "Enquiry not found." });
  }

  const current = enquirySnap.data()!;
  const staffPermissions = await getStaffPermissionsPolicy();
  const now = new Date().toISOString();
  const batch = db.batch();

  const appendActivity = (params: {
    activityAction: string;
    fieldChanged: string | null;
    previousValue: string | null;
    newValue: string | null;
    note: string | null;
  }) => {
    const actRef = db.collection("enquiry_activity").doc();
    batch.set(actRef, {
      id: actRef.id,
      enquiryId,
      enquiryCode: String(current.enquiryCode || enquiryId),
      action: params.activityAction,
      fieldChanged: params.fieldChanged,
      previousValue: params.previousValue,
      newValue: params.newValue,
      note: params.note,
      actorUid: actor.uid,
      actorEmail: actor.email,
      actorName: actor.displayName,
      actorRole: actor.role,
      timestamp: now,
    });
  };

  if (action === "ADD_REMARK") {
    const remark = sanitizePlainText(body.remark, 1000);
    if (remark.length < 2) {
      return res.status(400).json({ ok: false, message: "Remark cannot be empty." });
    }
    if (current.isDeleted && actor.role !== "admin") {
      return res.status(403).json({
        ok: false,
        message: "Cannot add remarks to deleted enquiries.",
      });
    }

    batch.update(enquiryRef, {
      remarksSummary: remark,
      updatedAt: now,
      lastUpdatedBy: actor.displayName,
    });
    appendActivity({
      activityAction: "REMARK_ADDED",
      fieldChanged: "remarksSummary",
      previousValue: current.remarksSummary ? String(current.remarksSummary) : null,
      newValue: remark,
      note: remark,
    });
    await batch.commit();
    return res.status(200).json({ ok: true, message: "Remark recorded." });
  }

  if (action === "UPDATE_STATUS") {
    if (actor.role !== "admin" && !staffPermissions.staffCanChangeStatus) {
      return res.status(403).json({
        ok: false,
        error: "STAFF_PERMISSION_RESTRICTED",
        message:
          "Staff status changes are currently disabled pending school policy confirmation.",
      });
    }
    const status = sanitizePlainText(body.status, 30);
    if (!ALLOWED_STATUSES.includes(status as (typeof ALLOWED_STATUSES)[number])) {
      return res.status(400).json({ ok: false, message: "Invalid enquiry status." });
    }
    if (status === current.status) {
      return res.status(200).json({ ok: true, message: "Status unchanged." });
    }
    batch.update(enquiryRef, {
      status,
      updatedAt: now,
      lastUpdatedBy: actor.displayName,
    });
    appendActivity({
      activityAction: "STATUS_CHANGED",
      fieldChanged: "status",
      previousValue: String(current.status),
      newValue: status,
      note: sanitizePlainText(body.note, 400) || null,
    });
    await batch.commit();
    return res.status(200).json({ ok: true, message: "Enquiry status updated." });
  }

  if (action === "UPDATE_FOLLOW_UP") {
    if (actor.role !== "admin" && !staffPermissions.staffCanManageFollowUpDates) {
      return res.status(403).json({
        ok: false,
        error: "STAFF_PERMISSION_RESTRICTED",
        message:
          "Managing follow-up dates is currently disabled for staff pending school confirmation.",
      });
    }
    const rawDate = body.followUpDate;
    const followUpDate =
      rawDate === null || rawDate === ""
        ? null
        : sanitizePlainText(rawDate, 20);
    if (followUpDate !== null && !/^\d{4}-\d{2}-\d{2}$/.test(followUpDate)) {
      return res.status(400).json({
        ok: false,
        message: "Follow-up date must be in YYYY-MM-DD format.",
      });
    }
    batch.update(enquiryRef, {
      followUpDate,
      updatedAt: now,
      lastUpdatedBy: actor.displayName,
    });
    appendActivity({
      activityAction: "FOLLOW_UP_UPDATED",
      fieldChanged: "followUpDate",
      previousValue: current.followUpDate ? String(current.followUpDate) : null,
      newValue: followUpDate,
      note: null,
    });
    await batch.commit();
    return res.status(200).json({ ok: true, message: "Follow-up date updated." });
  }

  if (action === "EDIT_DETAILS") {
    if (actor.role !== "admin" && !staffPermissions.staffCanEditEnquiryDetails) {
      return res.status(403).json({
        ok: false,
        error: "STAFF_PERMISSION_RESTRICTED",
        message:
          "Editing enquiry details is currently restricted to administrators.",
      });
    }

    const guardianName = sanitizePlainText(body.guardianName, 100);
    const mobileRaw = sanitizePlainText(body.mobileNumber, 20);
    const classApplyingFor = sanitizePlainText(body.classApplyingFor, 40);
    const academicYear = sanitizePlainText(body.academicYear, 20);
    const message = sanitizePlainText(body.message, 1500);

    if (
      guardianName.length < 2 ||
      !isValidIndianMobile(mobileRaw) ||
      !ALLOWED_CLASSES.includes(classApplyingFor as (typeof ALLOWED_CLASSES)[number]) ||
      !ALLOWED_ACADEMIC_YEARS.includes(
        academicYear as (typeof ALLOWED_ACADEMIC_YEARS)[number]
      ) ||
      message.length < 10
    ) {
      return res.status(400).json({
        ok: false,
        message: "Invalid enquiry details supplied.",
      });
    }

    const normalizedMobile = normalizeIndianMobile(mobileRaw);
    const formattedMobile = `+91 ${normalizedMobile}`;

    const changes: Array<{ field: string; prev: string; next: string }> = [];
    if (guardianName !== current.guardianName) {
      changes.push({ field: "guardianName", prev: String(current.guardianName), next: guardianName });
    }
    if (formattedMobile !== current.mobileNumber) {
      changes.push({ field: "mobileNumber", prev: String(current.mobileNumber), next: formattedMobile });
    }
    if (classApplyingFor !== current.classApplyingFor) {
      changes.push({ field: "classApplyingFor", prev: String(current.classApplyingFor), next: classApplyingFor });
    }
    if (academicYear !== current.academicYear) {
      changes.push({ field: "academicYear", prev: String(current.academicYear), next: academicYear });
    }
    if (message !== current.message) {
      changes.push({ field: "message", prev: String(current.message), next: message });
    }

    if (changes.length === 0) {
      return res.status(200).json({ ok: true, message: "No changes detected." });
    }

    batch.update(enquiryRef, {
      guardianName,
      mobileNumber: formattedMobile,
      normalizedMobile,
      classApplyingFor,
      academicYear,
      message,
      updatedAt: now,
      lastUpdatedBy: actor.displayName,
    });

    for (const ch of changes) {
      appendActivity({
        activityAction: "DETAILS_EDITED",
        fieldChanged: ch.field,
        previousValue: ch.prev,
        newValue: ch.next,
        note: `Updated ${ch.field}`,
      });
    }

    await batch.commit();
    return res.status(200).json({ ok: true, message: "Enquiry details updated." });
  }

  if (action === "FLAG_DUPLICATE") {
    if (actor.role !== "admin" && !staffPermissions.staffCanFlagDuplicates) {
      return res.status(403).json({
        ok: false,
        message: "Flagging duplicates is disabled for staff.",
      });
    }

    const targetCodeOrId = sanitizePlainText(body.targetEnquiryCode, 60);
    const reason =
      sanitizePlainText(body.reason, 400) || "Flagged by staff for admin duplicate review";

    if (!targetCodeOrId) {
      return res.status(400).json({
        ok: false,
        message: "Provide the suspected matching enquiry code or ID.",
      });
    }

    let targetDoc = await db.collection("enquiries").doc(targetCodeOrId).get();
    if (!targetDoc.exists) {
      const codeQuery = await db
        .collection("enquiries")
        .where("enquiryCode", "==", targetCodeOrId.toUpperCase())
        .limit(1)
        .get();
      if (!codeQuery.empty) {
        targetDoc = codeQuery.docs[0];
      }
    }

    if (!targetDoc.exists || targetDoc.id === enquiryId) {
      return res.status(404).json({
        ok: false,
        message: "Matching target enquiry was not found.",
      });
    }

    const targetData = targetDoc.data()!;
    const reviewRef = db.collection("duplicate_reviews").doc();
    batch.set(reviewRef, {
      id: reviewRef.id,
      primaryEnquiryId: targetDoc.id,
      duplicateEnquiryId: enquiryId,
      primaryEnquiryCode: String(targetData.enquiryCode || targetDoc.id),
      duplicateEnquiryCode: String(current.enquiryCode || enquiryId),
      matchReason: reason,
      status: "PENDING",
      flaggedByUid: actor.uid,
      flaggedByName: actor.displayName,
      flaggedAt: now,
      reviewedByUid: null,
      reviewedByName: null,
      reviewedAt: null,
      resolutionNotes: null,
    });

    const existingDupRefs = Array.isArray(current.possibleDuplicateOf)
      ? (current.possibleDuplicateOf as string[])
      : [];
    if (!existingDupRefs.includes(targetDoc.id)) {
      batch.update(enquiryRef, {
        possibleDuplicateOf: [...existingDupRefs, targetDoc.id],
        duplicateFlaggedBy: actor.displayName,
        duplicateFlaggedAt: now,
        updatedAt: now,
        lastUpdatedBy: actor.displayName,
      });
    }

    appendActivity({
      activityAction: "DUPLICATE_FLAGGED",
      fieldChanged: "possibleDuplicateOf",
      previousValue: null,
      newValue: String(targetData.enquiryCode || targetDoc.id),
      note: reason,
    });

    await batch.commit();
    return res.status(200).json({
      ok: true,
      message: "Suspected duplicate flagged for administrator review.",
    });
  }

  if (action === "SOFT_DELETE") {
    if (actor.role !== "admin") {
      return res.status(403).json({
        ok: false,
        error: "ADMIN_ONLY",
        message: "Only administrators can soft-delete enquiries.",
      });
    }
    batch.update(enquiryRef, {
      isDeleted: true,
      deletedAt: now,
      deletedBy: actor.displayName,
      updatedAt: now,
      lastUpdatedBy: actor.displayName,
    });
    appendActivity({
      activityAction: "SOFT_DELETED",
      fieldChanged: "isDeleted",
      previousValue: "false",
      newValue: "true",
      note: sanitizePlainText(body.note, 300) || "Moved to deleted enquiries",
    });
    await batch.commit();
    return res.status(200).json({ ok: true, message: "Enquiry moved to deleted records." });
  }

  if (action === "RESTORE") {
    if (actor.role !== "admin") {
      return res.status(403).json({
        ok: false,
        error: "ADMIN_ONLY",
        message: "Only administrators can restore deleted enquiries.",
      });
    }
    batch.update(enquiryRef, {
      isDeleted: false,
      deletedAt: null,
      deletedBy: null,
      updatedAt: now,
      lastUpdatedBy: actor.displayName,
    });
    appendActivity({
      activityAction: "RESTORED",
      fieldChanged: "isDeleted",
      previousValue: "true",
      newValue: "false",
      note: "Restored to active enquiry dashboard",
    });
    await batch.commit();
    return res.status(200).json({ ok: true, message: "Enquiry restored successfully." });
  }

  if (action === "PERMANENT_DELETE") {
    if (actor.role !== "admin") {
      return res.status(403).json({
        ok: false,
        error: "ADMIN_ONLY",
        message: "Permanent deletion is strictly restricted to administrators.",
      });
    }
    if (!current.isDeleted) {
      return res.status(400).json({
        ok: false,
        message: "Soft-delete the enquiry first before permanently deleting it.",
      });
    }
    if (body.confirmPermanentDelete !== true) {
      return res.status(400).json({
        ok: false,
        message: "Explicit permanent-deletion confirmation is required.",
      });
    }

    batch.delete(enquiryRef);
    appendActivity({
      activityAction: "SOFT_DELETED",
      fieldChanged: "permanentDelete",
      previousValue: String(current.enquiryCode || enquiryId),
      newValue: "PERMANENTLY_DELETED",
      note: "Enquiry document permanently removed by administrator.",
    });
    await batch.commit();
    return res.status(200).json({ ok: true, message: "Enquiry permanently deleted." });
  }

  return res.status(400).json({ ok: false, message: `Unsupported action: ${action}` });
}

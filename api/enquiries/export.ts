import ExcelJS from "exceljs";
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { authenticateRequest } from "../_lib/authGuard";
import { getAdminDb } from "../_lib/firebaseAdmin";
import { neutralizeSpreadsheetCell } from "../_lib/security";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ ok: false, message: "Method not allowed." });
  }

  const actor = await authenticateRequest(req, res, { requireAdmin: true });
  if (!actor) return;

  const includeDeleted = req.query.includeDeleted === "true";
  const db = getAdminDb();

  const [enquiriesSnap, activitySnap, reviewsSnap] = await Promise.all([
    db.collection("enquiries").orderBy("createdAt", "desc").get(),
    db.collection("enquiry_activity").orderBy("timestamp", "desc").get(),
    db.collection("duplicate_reviews").orderBy("flaggedAt", "desc").get(),
  ]);

  const enquiries = enquiriesSnap.docs
    .map((doc) => doc.data())
    .filter((row) => (includeDeleted ? true : !row.isDeleted));

  const visibleIds = new Set(enquiries.map((e) => String(e.id)));
  const activities = activitySnap.docs
    .map((doc) => doc.data())
    .filter((act) => includeDeleted || visibleIds.has(String(act.enquiryId)));
  const reviews = reviewsSnap.docs.map((doc) => doc.data());

  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Thiruvalluvar Vidhyashram Enquiry Portal";
  workbook.created = new Date();

  const enquiriesSheet = workbook.addWorksheet("Enquiries");
  enquiriesSheet.columns = [
    { header: "Enquiry ID", key: "enquiryCode", width: 18 },
    { header: "Internal Doc ID", key: "id", width: 24 },
    { header: "Parent / Guardian Name", key: "guardianName", width: 24 },
    { header: "Mobile Number", key: "mobileNumber", width: 18 },
    { header: "Class Seeking Admission", key: "classApplyingFor", width: 20 },
    { header: "Academic Year", key: "academicYear", width: 14 },
    { header: "Status", key: "status", width: 18 },
    { header: "Follow-Up Date", key: "followUpDate", width: 16 },
    { header: "Latest Remarks", key: "remarksSummary", width: 34 },
    { header: "Enquiry Message", key: "message", width: 42 },
    { header: "Source", key: "source", width: 20 },
    { header: "Merged Into", key: "mergedIntoId", width: 22 },
    { header: "Merged From", key: "mergedFromIds", width: 24 },
    { header: "Soft Deleted", key: "isDeleted", width: 14 },
    { header: "Created At", key: "createdAt", width: 24 },
    { header: "Updated At", key: "updatedAt", width: 24 },
    { header: "Last Updated By", key: "lastUpdatedBy", width: 22 },
  ];
  enquiriesSheet.getRow(1).font = { bold: true };

  for (const row of enquiries) {
    enquiriesSheet.addRow({
      enquiryCode: neutralizeSpreadsheetCell(row.enquiryCode),
      id: neutralizeSpreadsheetCell(row.id),
      guardianName: neutralizeSpreadsheetCell(row.guardianName),
      mobileNumber: neutralizeSpreadsheetCell(row.mobileNumber),
      classApplyingFor: neutralizeSpreadsheetCell(row.classApplyingFor),
      academicYear: neutralizeSpreadsheetCell(row.academicYear),
      status: neutralizeSpreadsheetCell(row.status),
      followUpDate: neutralizeSpreadsheetCell(row.followUpDate || ""),
      remarksSummary: neutralizeSpreadsheetCell(row.remarksSummary || ""),
      message: neutralizeSpreadsheetCell(row.message),
      source: neutralizeSpreadsheetCell(row.source),
      mergedIntoId: neutralizeSpreadsheetCell(row.mergedIntoId || ""),
      mergedFromIds: neutralizeSpreadsheetCell(
        Array.isArray(row.mergedFromIds) ? row.mergedFromIds.join(", ") : ""
      ),
      isDeleted: row.isDeleted ? "YES" : "NO",
      createdAt: neutralizeSpreadsheetCell(row.createdAt),
      updatedAt: neutralizeSpreadsheetCell(row.updatedAt),
      lastUpdatedBy: neutralizeSpreadsheetCell(row.lastUpdatedBy || ""),
    });
  }

  const activitySheet = workbook.addWorksheet("Activity History");
  activitySheet.columns = [
    { header: "Activity ID", key: "id", width: 24 },
    { header: "Enquiry ID", key: "enquiryCode", width: 18 },
    { header: "Action", key: "action", width: 20 },
    { header: "Field Changed", key: "fieldChanged", width: 18 },
    { header: "Previous Value", key: "previousValue", width: 26 },
    { header: "New Value", key: "newValue", width: 26 },
    { header: "Note", key: "note", width: 38 },
    { header: "Staff / Admin Name", key: "actorName", width: 22 },
    { header: "Actor Email", key: "actorEmail", width: 28 },
    { header: "Actor Role", key: "actorRole", width: 16 },
    { header: "Timestamp", key: "timestamp", width: 24 },
  ];
  activitySheet.getRow(1).font = { bold: true };

  for (const act of activities) {
    activitySheet.addRow({
      id: neutralizeSpreadsheetCell(act.id),
      enquiryCode: neutralizeSpreadsheetCell(act.enquiryCode),
      action: neutralizeSpreadsheetCell(act.action),
      fieldChanged: neutralizeSpreadsheetCell(act.fieldChanged || ""),
      previousValue: neutralizeSpreadsheetCell(act.previousValue || ""),
      newValue: neutralizeSpreadsheetCell(act.newValue || ""),
      note: neutralizeSpreadsheetCell(act.note || ""),
      actorName: neutralizeSpreadsheetCell(act.actorName),
      actorEmail: neutralizeSpreadsheetCell(act.actorEmail),
      actorRole: neutralizeSpreadsheetCell(act.actorRole),
      timestamp: neutralizeSpreadsheetCell(act.timestamp),
    });
  }

  const duplicateSheet = workbook.addWorksheet("Duplicate Reviews");
  duplicateSheet.columns = [
    { header: "Review ID", key: "id", width: 24 },
    { header: "Primary Code", key: "primaryEnquiryCode", width: 18 },
    { header: "Duplicate Code", key: "duplicateEnquiryCode", width: 18 },
    { header: "Match Reason", key: "matchReason", width: 36 },
    { header: "Status", key: "status", width: 18 },
    { header: "Flagged By", key: "flaggedByName", width: 22 },
    { header: "Flagged At", key: "flaggedAt", width: 24 },
    { header: "Reviewed By", key: "reviewedByName", width: 22 },
    { header: "Reviewed At", key: "reviewedAt", width: 24 },
    { header: "Resolution Notes", key: "resolutionNotes", width: 36 },
  ];
  duplicateSheet.getRow(1).font = { bold: true };

  for (const rev of reviews) {
    duplicateSheet.addRow({
      id: neutralizeSpreadsheetCell(rev.id),
      primaryEnquiryCode: neutralizeSpreadsheetCell(rev.primaryEnquiryCode),
      duplicateEnquiryCode: neutralizeSpreadsheetCell(rev.duplicateEnquiryCode),
      matchReason: neutralizeSpreadsheetCell(rev.matchReason),
      status: neutralizeSpreadsheetCell(rev.status),
      flaggedByName: neutralizeSpreadsheetCell(rev.flaggedByName),
      flaggedAt: neutralizeSpreadsheetCell(rev.flaggedAt),
      reviewedByName: neutralizeSpreadsheetCell(rev.reviewedByName || ""),
      reviewedAt: neutralizeSpreadsheetCell(rev.reviewedAt || ""),
      resolutionNotes: neutralizeSpreadsheetCell(rev.resolutionNotes || ""),
    });
  }

  const metaSheet = workbook.addWorksheet("Export Metadata");
  metaSheet.columns = [
    { header: "Field", key: "field", width: 32 },
    { header: "Value", key: "value", width: 68 },
  ];
  metaSheet.getRow(1).font = { bold: true };
  metaSheet.addRows([
    { field: "Generated At (UTC)", value: new Date().toISOString() },
    { field: "Exported By Admin", value: `${actor.displayName} (${actor.email})` },
    { field: "Included Soft-Deleted Records", value: includeDeleted ? "YES" : "NO" },
    { field: "Enquiry Rows Exported", value: String(enquiries.length) },
    { field: "Activity Rows Exported", value: String(activities.length) },
    {
      field: "Backup Notice",
      value:
        "This workbook exports enquiry, activity, and duplicate-review records for reporting and manual Phase 1 archival. It is NOT a complete Firestore database snapshot/restore.",
    },
  ]);

  const buffer = await workbook.xlsx.writeBuffer();
  const dateTag = new Date().toISOString().slice(0, 10);

  res.setHeader(
    "Content-Type",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  );
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="thiruvalluvar-enquiries-${dateTag}.xlsx"`
  );
  res.setHeader("Cache-Control", "no-store");
  return res.status(200).send(Buffer.from(buffer));
}

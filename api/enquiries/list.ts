import type { VercelRequest, VercelResponse } from "@vercel/node";
import { authenticateRequest, getStaffPermissionsPolicy } from "../_lib/authGuard";
import { getAdminDb } from "../_lib/firebaseAdmin";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ ok: false, message: "Method not allowed." });
  }

  const actor = await authenticateRequest(req, res);
  if (!actor) return;

  const includeDeletedRequested = req.query.includeDeleted === "true";
  if (includeDeletedRequested && actor.role !== "admin") {
    return res.status(403).json({
      ok: false,
      error: "ADMIN_ONLY",
      message: "Viewing soft-deleted enquiries is restricted to administrators.",
    });
  }

  const db = getAdminDb();
  const snap = await db
    .collection("enquiries")
    .orderBy("createdAt", "desc")
    .limit(500)
    .get();

  const statusFilter =
    typeof req.query.status === "string" && req.query.status !== "ALL"
      ? req.query.status
      : null;
  const searchQuery =
    typeof req.query.search === "string" ? req.query.search.trim().toLowerCase() : "";

  const enquiries = snap.docs
    .map((doc) => doc.data())
    .filter((item) => {
      const isDeleted = Boolean(item.isDeleted);
      if (!includeDeletedRequested && isDeleted) return false;
      if (includeDeletedRequested && !isDeleted) return false;
      if (statusFilter && item.status !== statusFilter) return false;
      if (searchQuery) {
        const hay = `${item.enquiryCode || ""} ${item.guardianName || ""} ${item.mobileNumber || ""} ${item.classApplyingFor || ""}`.toLowerCase();
        if (!hay.includes(searchQuery)) return false;
      }
      return true;
    });

  const duplicateReviewsSnap = await db
    .collection("duplicate_reviews")
    .orderBy("flaggedAt", "desc")
    .limit(200)
    .get();

  const duplicateReviews = duplicateReviewsSnap.docs.map((doc) => doc.data());
  const staffPermissions = await getStaffPermissionsPolicy();

  return res.status(200).json({
    ok: true,
    enquiries,
    duplicateReviews,
    staffPermissions,
  });
}

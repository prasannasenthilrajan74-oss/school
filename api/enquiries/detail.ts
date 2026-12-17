import type { VercelRequest, VercelResponse } from "@vercel/node";
import { authenticateRequest } from "../_lib/authGuard";
import { getAdminDb } from "../_lib/firebaseAdmin";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ ok: false, message: "Method not allowed." });
  }

  const actor = await authenticateRequest(req, res);
  if (!actor) return;

  const id = typeof req.query.id === "string" ? req.query.id.trim() : "";
  if (!id) {
    return res.status(400).json({ ok: false, message: "Missing enquiry ID." });
  }

  const db = getAdminDb();
  const enquirySnap = await db.collection("enquiries").doc(id).get();
  if (!enquirySnap.exists) {
    return res.status(404).json({ ok: false, message: "Enquiry not found." });
  }

  const enquiry = enquirySnap.data()!;
  if (enquiry.isDeleted && actor.role !== "admin") {
    return res.status(403).json({
      ok: false,
      error: "ADMIN_ONLY",
      message: "Soft-deleted enquiries can only be inspected by administrators.",
    });
  }

  const activitySnap = await db
    .collection("enquiry_activity")
    .where("enquiryId", "==", id)
    .get();

  const activities = activitySnap.docs
    .map((doc) => doc.data())
    .sort((a, b) => String(b.timestamp).localeCompare(String(a.timestamp)));

  return res.status(200).json({
    ok: true,
    enquiry,
    activities,
  });
}

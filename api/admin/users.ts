import type { VercelRequest, VercelResponse } from "@vercel/node";
import { authenticateRequest, getStaffPermissionsPolicy } from "../_lib/authGuard";
import { getAdminAuth, getAdminDb } from "../_lib/firebaseAdmin";
import { sanitizePlainText } from "../_lib/security";

function validateStrongPassword(password: unknown): string | null {
  if (typeof password !== "string" || password.length < 10 || password.length > 128) {
    return "Password must be between 10 and 128 characters.";
  }
  if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/\d/.test(password)) {
    return "Password must contain at least one uppercase letter, one lowercase letter, and one digit.";
  }
  return null;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const actor = await authenticateRequest(req, res, { requireAdmin: true });
  if (!actor) return;

  const adminAuth = getAdminAuth();
  const db = getAdminDb();
  const now = new Date().toISOString();

  if (req.method === "GET") {
    const [usersSnap, staffPermissions] = await Promise.all([
      db.collection("users").orderBy("createdAt", "desc").get(),
      getStaffPermissionsPolicy(),
    ]);

    const users = usersSnap.docs.map((doc) => {
      const data = doc.data();
      return {
        uid: String(data.uid || doc.id),
        email: String(data.email || ""),
        displayName: String(data.displayName || ""),
        role: data.role === "admin" ? "admin" : "staff",
        disabled: Boolean(data.disabled),
        emailVerified: Boolean(data.emailVerified),
        mfaEnrolled: Boolean(data.mfaEnrolled),
        createdAt: String(data.createdAt || ""),
        createdBy: data.createdBy ? String(data.createdBy) : null,
        lastUpdatedAt: String(data.lastUpdatedAt || ""),
      };
    });

    return res.status(200).json({ ok: true, users, staffPermissions });
  }

  if (req.method === "POST") {
    const body = (req.body || {}) as Record<string, unknown>;
    const email = sanitizePlainText(body.email, 160).toLowerCase();
    const displayName = sanitizePlainText(body.displayName, 100);
    const initialPassword = body.initialPassword;

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ ok: false, message: "Enter a valid staff email address." });
    }
    if (displayName.length < 2) {
      return res.status(400).json({ ok: false, message: "Enter a staff display name." });
    }
    const passwordErr = validateStrongPassword(initialPassword);
    if (passwordErr) {
      return res.status(400).json({ ok: false, message: passwordErr });
    }

    try {
      const created = await adminAuth.createUser({
        email,
        password: String(initialPassword),
        displayName,
        emailVerified: false,
        disabled: false,
      });

      await adminAuth.setCustomUserClaims(created.uid, { role: "staff" });

      // Never store plaintext passwords in Firestore.
      await db.collection("users").doc(created.uid).set({
        uid: created.uid,
        email,
        displayName,
        role: "staff",
        disabled: false,
        emailVerified: false,
        mfaEnrolled: false,
        createdAt: now,
        createdBy: actor.displayName,
        lastUpdatedAt: now,
      });

      return res.status(201).json({
        ok: true,
        uid: created.uid,
        message: `Staff account created for ${email}.`,
      });
    } catch (error) {
      const message =
        (error as { message?: string })?.message || "Failed to create staff account.";
      return res.status(400).json({ ok: false, message });
    }
  }

  if (req.method === "PATCH") {
    const body = (req.body || {}) as Record<string, unknown>;
    const action = typeof body.action === "string" ? body.action.trim() : "";

    if (action === "UPDATE_STAFF_PERMISSIONS") {
      const nextPolicy = {
        staffCanChangeStatus: Boolean(body.staffCanChangeStatus),
        staffCanEditEnquiryDetails: Boolean(body.staffCanEditEnquiryDetails),
        staffCanManageFollowUpDates: Boolean(body.staffCanManageFollowUpDates),
        staffCanFlagDuplicates:
          body.staffCanFlagDuplicates === undefined
            ? true
            : Boolean(body.staffCanFlagDuplicates),
        pendingAdminConfirmation: Boolean(body.pendingAdminConfirmation),
        updatedAt: now,
        updatedBy: actor.displayName,
      };
      await db
        .collection("system_settings")
        .doc("staff_permissions")
        .set(nextPolicy, { merge: true });
      return res.status(200).json({
        ok: true,
        staffPermissions: nextPolicy,
        message: "Staff permission policy updated.",
      });
    }

    const uid = typeof body.uid === "string" ? body.uid.trim() : "";
    if (!uid) {
      return res.status(400).json({ ok: false, message: "Target user UID is required." });
    }
    if (uid === actor.uid) {
      return res.status(400).json({
        ok: false,
        message: "Administrators cannot disable or reset their own active account here.",
      });
    }

    const userSnap = await db.collection("users").doc(uid).get();
    if (!userSnap.exists) {
      return res.status(404).json({ ok: false, message: "User profile not found." });
    }
    if (userSnap.data()?.role === "admin") {
      return res.status(403).json({
        ok: false,
        message: "Modifying another administrator account via staff management is blocked.",
      });
    }

    if (action === "TOGGLE_DISABLED") {
      const disabled = Boolean(body.disabled);
      await adminAuth.updateUser(uid, { disabled });
      if (disabled) {
        await adminAuth.revokeRefreshTokens(uid);
      }
      await db.collection("users").doc(uid).update({
        disabled,
        lastUpdatedAt: now,
      });
      return res.status(200).json({
        ok: true,
        message: disabled
          ? "Staff account disabled and active refresh tokens revoked."
          : "Staff account re-enabled.",
      });
    }

    if (action === "RESET_PASSWORD") {
      const passwordErr = validateStrongPassword(body.newPassword);
      if (passwordErr) {
        return res.status(400).json({ ok: false, message: passwordErr });
      }
      await adminAuth.updateUser(uid, { password: String(body.newPassword) });
      await adminAuth.revokeRefreshTokens(uid);
      await db.collection("users").doc(uid).update({
        lastUpdatedAt: now,
      });
      return res.status(200).json({
        ok: true,
        message: "Staff password reset and active sessions revoked.",
      });
    }

    return res.status(400).json({ ok: false, message: `Unknown PATCH action: ${action}` });
  }

  if (req.method === "DELETE") {
    const uid =
      typeof req.query.uid === "string"
        ? req.query.uid.trim()
        : typeof (req.body as Record<string, unknown> | undefined)?.uid === "string"
          ? String((req.body as Record<string, unknown>).uid).trim()
          : "";

    if (!uid) {
      return res.status(400).json({ ok: false, message: "User UID is required." });
    }
    if (uid === actor.uid) {
      return res.status(400).json({
        ok: false,
        message: "Administrators cannot delete their own account.",
      });
    }

    const userSnap = await db.collection("users").doc(uid).get();
    if (userSnap.exists && userSnap.data()?.role === "admin") {
      return res.status(403).json({
        ok: false,
        message: "Administrator accounts cannot be deleted from staff management.",
      });
    }

    await adminAuth.deleteUser(uid);
    await db.collection("users").doc(uid).delete();
    return res.status(200).json({ ok: true, message: "Staff account deleted." });
  }

  res.setHeader("Allow", "GET, POST, PATCH, DELETE");
  return res.status(405).json({ ok: false, message: "Method not allowed." });
}

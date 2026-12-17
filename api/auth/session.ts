import type { VercelRequest, VercelResponse } from "@vercel/node";
import { authenticateRequest, getStaffPermissionsPolicy } from "../_lib/authGuard";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const actor = await authenticateRequest(req, res, {
    allowIncompleteAdminOnboarding: true,
  });
  if (!actor) return;

  const staffPermissions = await getStaffPermissionsPolicy();

  const emailVerificationRequired = actor.role === "admin" && !actor.emailVerified;
  const mfaRequired = actor.role === "admin";
  const mfaSatisfied =
    actor.role === "staff" || (actor.mfaEnrolled && actor.mfaSatisfiedOnToken);

  return res.status(200).json({
    ok: true,
    user: {
      uid: actor.uid,
      email: actor.email,
      displayName: actor.displayName,
      role: actor.role,
      disabled: actor.disabled,
      emailVerified: actor.emailVerified,
      mfaEnrolled: actor.mfaEnrolled,
      mfaSatisfiedOnToken: actor.mfaSatisfiedOnToken,
    },
    emailVerificationRequired,
    mfaRequired,
    mfaSatisfied,
    staffPermissions,
  });
}

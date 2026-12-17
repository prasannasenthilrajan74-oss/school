import type { VercelRequest, VercelResponse } from "@vercel/node";
import type { DecodedIdToken } from "firebase-admin/auth";
import { getAdminAuth, getAdminDb, isFirebaseAdminConfigured } from "./firebaseAdmin";

export type UserRole = "admin" | "staff";

export interface StaffPermissionsPolicy {
  staffCanChangeStatus: boolean;
  staffCanEditEnquiryDetails: boolean;
  staffCanManageFollowUpDates: boolean;
  staffCanFlagDuplicates: boolean;
  pendingAdminConfirmation?: boolean;
  updatedAt?: string;
  updatedBy?: string;
}

export const DEFAULT_STAFF_PERMISSIONS: StaffPermissionsPolicy = {
  staffCanChangeStatus: false,
  staffCanEditEnquiryDetails: false,
  staffCanManageFollowUpDates: false,
  staffCanFlagDuplicates: true,
  pendingAdminConfirmation: true,
};

export interface AuthenticatedActor {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  disabled: boolean;
  emailVerified: boolean;
  mfaEnrolled: boolean;
  mfaSatisfiedOnToken: boolean;
  decodedToken: DecodedIdToken;
}

export async function getStaffPermissionsPolicy(): Promise<StaffPermissionsPolicy> {
  const db = getAdminDb();
  const snap = await db.collection("system_settings").doc("staff_permissions").get();
  if (!snap.exists) {
    return { ...DEFAULT_STAFF_PERMISSIONS };
  }
  const data = snap.data() || {};
  return {
    staffCanChangeStatus: Boolean(data.staffCanChangeStatus),
    staffCanEditEnquiryDetails: Boolean(data.staffCanEditEnquiryDetails),
    staffCanManageFollowUpDates: Boolean(data.staffCanManageFollowUpDates),
    staffCanFlagDuplicates:
      data.staffCanFlagDuplicates === undefined ? true : Boolean(data.staffCanFlagDuplicates),
    pendingAdminConfirmation:
      data.pendingAdminConfirmation === undefined
        ? true
        : Boolean(data.pendingAdminConfirmation),
    updatedAt: typeof data.updatedAt === "string" ? data.updatedAt : undefined,
    updatedBy: typeof data.updatedBy === "string" ? data.updatedBy : undefined,
  };
}

export async function authenticateRequest(
  req: VercelRequest,
  res: VercelResponse,
  options: {
    allowIncompleteAdminOnboarding?: boolean;
    requireAdmin?: boolean;
  } = {}
): Promise<AuthenticatedActor | null> {
  if (!isFirebaseAdminConfigured()) {
    res.status(503).json({
      ok: false,
      error: "FIREBASE_ADMIN_UNCONFIGURED",
      message: "Backend authentication is not configured yet.",
    });
    return null;
  }

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({
      ok: false,
      error: "UNAUTHORIZED",
      message: "Missing bearer authentication token.",
    });
    return null;
  }

  const idToken = authHeader.slice("Bearer ".length).trim();
  if (!idToken) {
    res.status(401).json({
      ok: false,
      error: "UNAUTHORIZED",
      message: "Empty bearer token.",
    });
    return null;
  }

  try {
    const adminAuth = getAdminAuth();
    const adminDb = getAdminDb();
    const decoded = await adminAuth.verifyIdToken(idToken, true);
    const userRecord = await adminAuth.getUser(decoded.uid);

    if (userRecord.disabled) {
      res.status(403).json({
        ok: false,
        error: "ACCOUNT_DISABLED",
        message: "This user account has been disabled by an administrator.",
      });
      return null;
    }

    const userSnap = await adminDb.collection("users").doc(decoded.uid).get();
    const userData = userSnap.exists ? userSnap.data() : null;

    const claimRole = decoded.role as UserRole | undefined;
    const docRole = userData?.role as UserRole | undefined;
    const role: UserRole | undefined =
      claimRole === "admin" || docRole === "admin"
        ? "admin"
        : claimRole === "staff" || docRole === "staff"
          ? "staff"
          : undefined;

    if (!role || userData?.disabled === true) {
      res.status(403).json({
        ok: false,
        error: "FORBIDDEN",
        message: "Account does not have active staff or admin authorization.",
      });
      return null;
    }

    const mfaFactors = userRecord.multiFactor?.enrolledFactors || [];
    const mfaEnrolled = mfaFactors.length > 0;
    const secondFactor = (
      decoded.firebase as { sign_in_second_factor?: string } | undefined
    )?.sign_in_second_factor;
    const mfaSatisfiedOnToken = Boolean(secondFactor);

    const actor: AuthenticatedActor = {
      uid: decoded.uid,
      email: userRecord.email || decoded.email || "",
      displayName:
        (userData?.displayName as string) ||
        userRecord.displayName ||
        userRecord.email ||
        "School User",
      role,
      disabled: false,
      emailVerified: Boolean(userRecord.emailVerified && decoded.email_verified),
      mfaEnrolled,
      mfaSatisfiedOnToken,
      decodedToken: decoded,
    };

    if (role === "admin" && !options.allowIncompleteAdminOnboarding) {
      if (!actor.emailVerified) {
        res.status(403).json({
          ok: false,
          error: "ADMIN_EMAIL_UNVERIFIED",
          message: "Admin accounts require a verified email address.",
        });
        return null;
      }

      if (!actor.mfaEnrolled || !actor.mfaSatisfiedOnToken) {
        res.status(403).json({
          ok: false,
          error: "ADMIN_MFA_REQUIRED",
          message:
            "Admin accounts require multi-factor authentication (MFA) verification.",
        });
        return null;
      }
    }

    if (options.requireAdmin && role !== "admin") {
      res.status(403).json({
        ok: false,
        error: "ADMIN_ONLY",
        message: "This operation requires an administrator account.",
      });
      return null;
    }

    return actor;
  } catch (error) {
    const code = (error as { code?: string })?.code || "AUTH_FAILED";
    res.status(401).json({
      ok: false,
      error: code,
      message: "Invalid, expired, or revoked authentication session.",
    });
    return null;
  }
}

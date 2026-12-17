import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  getMultiFactorResolver,
  multiFactor,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  TotpMultiFactorGenerator,
  type MultiFactorError,
  type MultiFactorResolver,
  type TotpSecret,
  type User,
} from "firebase/auth";
import {
  getFirebaseAuth,
  initAppCheckIfConfigured,
  isFirebaseClientConfigured,
} from "../../../lib/firebase/client";
import {
  DEFAULT_STAFF_PERMISSIONS,
  type AppUserProfile,
  type StaffPermissionsPolicy,
} from "../types/auth.types";

export interface SessionState {
  loading: boolean;
  firebaseConfigured: boolean;
  firebaseUser: User | null;
  profile: AppUserProfile | null;
  staffPermissions: StaffPermissionsPolicy;
  emailVerificationRequired: boolean;
  mfaRequired: boolean;
  mfaSatisfied: boolean;
  mfaResolver: MultiFactorResolver | null;
  error: string | null;
}

interface AuthContextValue extends SessionState {
  loginWithPassword: (email: string, password: string) => Promise<{
    ok: boolean;
    needsMfaChallenge?: boolean;
    error?: string;
  }>;
  completeMfaSignIn: (totpCode: string) => Promise<{ ok: boolean; error?: string }>;
  beginTotpEnrollment: () => Promise<{
    ok: boolean;
    secret?: TotpSecret;
    otpauthUrl?: string;
    manualKey?: string;
    error?: string;
  }>;
  finishTotpEnrollment: (
    secret: TotpSecret,
    verificationCode: string
  ) => Promise<{ ok: boolean; error?: string }>;
  resendVerificationEmail: () => Promise<{ ok: boolean; message: string }>;
  requestPasswordReset: (email: string) => Promise<{ ok: boolean; message: string }>;
  refreshSession: () => Promise<void>;
  getIdToken: () => Promise<string | null>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const configured = isFirebaseClientConfigured();
  const [state, setState] = useState<SessionState>({
    loading: configured,
    firebaseConfigured: configured,
    firebaseUser: null,
    profile: null,
    staffPermissions: DEFAULT_STAFF_PERMISSIONS,
    emailVerificationRequired: false,
    mfaRequired: false,
    mfaSatisfied: false,
    mfaResolver: null,
    error: null,
  });

  const syncServerSession = useCallback(async (user: User | null) => {
    if (!user) {
      setState((prev) => ({
        ...prev,
        loading: false,
        firebaseUser: null,
        profile: null,
        emailVerificationRequired: false,
        mfaRequired: false,
        mfaSatisfied: false,
        error: null,
      }));
      return;
    }

    try {
      const token = await user.getIdToken(true);
      const response = await fetch("/api/auth/session", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const contentType = response.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        throw new Error("Authentication backend endpoint (/api/auth/session) is unavailable.");
      }

      const data = (await response.json()) as {
        ok: boolean;
        user?: AppUserProfile;
        emailVerificationRequired?: boolean;
        mfaRequired?: boolean;
        mfaSatisfied?: boolean;
        staffPermissions?: StaffPermissionsPolicy;
        message?: string;
      };

      if (!response.ok || !data.ok || !data.user) {
        await signOut(getFirebaseAuth());
        setState((prev) => ({
          ...prev,
          loading: false,
          firebaseUser: null,
          profile: null,
          error: data.message || "Access denied for this account.",
        }));
        return;
      }

      setState((prev) => ({
        ...prev,
        loading: false,
        firebaseUser: user,
        profile: data.user!,
        staffPermissions: data.staffPermissions || DEFAULT_STAFF_PERMISSIONS,
        emailVerificationRequired: Boolean(data.emailVerificationRequired),
        mfaRequired: Boolean(data.mfaRequired),
        mfaSatisfied: Boolean(data.mfaSatisfied),
        mfaResolver: null,
        error: null,
      }));
    } catch (err) {
      setState((prev) => ({
        ...prev,
        loading: false,
        firebaseUser: user,
        profile: null,
        error:
          err instanceof Error
            ? err.message
            : "Could not verify portal session with the server.",
      }));
    }
  }, []);

  useEffect(() => {
    if (!configured) return;
    initAppCheckIfConfigured();
    const auth = getFirebaseAuth();
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      void syncServerSession(user);
    });
    return () => unsubscribe();
  }, [configured, syncServerSession]);

  const loginWithPassword = async (email: string, password: string) => {
    if (!configured) {
      return { ok: false, error: "Firebase client configuration is missing." };
    }

    try {
      setState((prev) => ({ ...prev, error: null, mfaResolver: null }));
      const auth = getFirebaseAuth();
      const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
      await syncServerSession(credential.user);
      return { ok: true };
    } catch (err) {
      const fbErr = err as { code?: string; message?: string };
      if (fbErr.code === "auth/multi-factor-auth-required") {
        const resolver = getMultiFactorResolver(
          getFirebaseAuth(),
          err as MultiFactorError
        );
        setState((prev) => ({
          ...prev,
          mfaResolver: resolver,
          error: null,
        }));
        return { ok: false, needsMfaChallenge: true };
      }

      let message = "Invalid email or password.";
      if (fbErr.code === "auth/user-disabled") {
        message = "This account has been disabled by an administrator.";
      } else if (fbErr.code === "auth/too-many-requests") {
        message = "Too many failed login attempts. Please wait and try again.";
      }
      setState((prev) => ({ ...prev, error: message }));
      return { ok: false, error: message };
    }
  };

  const completeMfaSignIn = async (totpCode: string) => {
    if (!state.mfaResolver) {
      return { ok: false, error: "No active MFA sign-in challenge found." };
    }

    try {
      const totpHint = state.mfaResolver.hints.find(
        (h) => h.factorId === TotpMultiFactorGenerator.FACTOR_ID
      );
      if (!totpHint) {
        return {
          ok: false,
          error: "TOTP authenticator factor is not enrolled on this account.",
        };
      }
      const assertion = TotpMultiFactorGenerator.assertionForSignIn(
        totpHint.uid,
        totpCode.trim()
      );
      const cred = await state.mfaResolver.resolveSignIn(assertion);
      await syncServerSession(cred.user);
      return { ok: true };
    } catch {
      return { ok: false, error: "Invalid 6-digit authenticator code. Try again." };
    }
  };

  const beginTotpEnrollment = async () => {
    if (!state.firebaseUser) {
      return { ok: false, error: "Sign in first to enroll MFA." };
    }
    try {
      await state.firebaseUser.reload();
      if (!state.firebaseUser.emailVerified) {
        return {
          ok: false,
          error: "Please verify your email address before enrolling MFA.",
        };
      }
      const session = await multiFactor(state.firebaseUser).getSession();
      const secret = await TotpMultiFactorGenerator.generateSecret(session);
      const otpauthUrl = secret.generateQrCodeUrl(
        state.firebaseUser.email || "admin@thiruvalluvarvidhyashram.school",
        "Thiruvalluvar Vidhyashram Portal"
      );
      return {
        ok: true,
        secret,
        otpauthUrl,
        manualKey: secret.secretKey,
      };
    } catch (err) {
      return {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : "Could not initialize TOTP MFA secret.",
      };
    }
  };

  const finishTotpEnrollment = async (secret: TotpSecret, verificationCode: string) => {
    if (!state.firebaseUser) {
      return { ok: false, error: "Session expired." };
    }
    try {
      const assertion = TotpMultiFactorGenerator.assertionForEnrollment(
        secret,
        verificationCode.trim()
      );
      await multiFactor(state.firebaseUser).enroll(assertion, "Authenticator App");
      await syncServerSession(state.firebaseUser);
      return { ok: true };
    } catch {
      return {
        ok: false,
        error: "Verification code did not match. Ensure device clock is accurate.",
      };
    }
  };

  const resendVerificationEmail = async () => {
    if (!state.firebaseUser) {
      return { ok: false, message: "Sign in first to send verification email." };
    }
    try {
      await sendEmailVerification(state.firebaseUser);
      return {
        ok: true,
        message: "Verification email sent. Check your inbox and reload once verified.",
      };
    } catch (err) {
      return {
        ok: false,
        message: err instanceof Error ? err.message : "Could not send verification email.",
      };
    }
  };

  const requestPasswordReset = async (email: string) => {
    if (!configured) {
      return { ok: false, message: "Firebase configuration missing." };
    }
    try {
      await sendPasswordResetEmail(getFirebaseAuth(), email.trim());
      return {
        ok: true,
        message:
          "If an account exists for that email, a password reset link has been sent.",
      };
    } catch {
      return {
        ok: false,
        message: "Unable to send password reset email right now.",
      };
    }
  };

  const refreshSession = async () => {
    if (state.firebaseUser) {
      await state.firebaseUser.reload();
      await syncServerSession(state.firebaseUser);
    }
  };

  const getIdToken = async () => {
    if (!state.firebaseUser) return null;
    return state.firebaseUser.getIdToken(false);
  };

  const logout = async () => {
    if (configured) {
      await signOut(getFirebaseAuth());
    }
    await syncServerSession(null);
  };

  return (
    <AuthContext.Provider
      value={{
        ...state,
        loginWithPassword,
        completeMfaSignIn,
        beginTotpEnrollment,
        finishTotpEnrollment,
        resendVerificationEmail,
        requestPasswordReset,
        refreshSession,
        getIdToken,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside <AuthProvider />");
  }
  return ctx;
}

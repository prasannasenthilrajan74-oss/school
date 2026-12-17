import { useEffect, useState, type FormEvent } from "react";
import { KeyRound, ShieldAlert, Trash2, UserPlus } from "lucide-react";
import {
  createStaffAccount,
  deleteStaffAccount,
  fetchAdminUsers,
  updateAdminUserOrPolicy,
} from "../../enquiries/services/dashboardApi";
import type { AppUserProfile, StaffPermissionsPolicy } from "../types/auth.types";

interface AdminUsersPanelProps {
  getIdToken: () => Promise<string | null>;
  initialPermissions: StaffPermissionsPolicy;
  onPolicyChanged: (policy: StaffPermissionsPolicy) => void;
}

export function AdminUsersPanel({
  getIdToken,
  initialPermissions,
  onPolicyChanged,
}: AdminUsersPanelProps) {
  const [users, setUsers] = useState<AppUserProfile[]>([]);
  const [policy, setPolicy] = useState<StaffPermissionsPolicy>(initialPermissions);
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [initialPassword, setInitialPassword] = useState("");
  const [resetPasswords, setResetPasswords] = useState<Record<string, string>>({});

  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function loadUsers() {
    setError(null);
    try {
      const token = await getIdToken();
      if (!token) return;
      const res = await fetchAdminUsers(token);
      setUsers(res.users);
      setPolicy(res.staffPermissions);
      onPolicyChanged(res.staffPermissions);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load user directory.");
    }
  }

  useEffect(() => {
    void loadUsers();
  }, []);

  async function handleCreateStaff(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setBusy(true);
    try {
      const token = await getIdToken();
      if (!token) throw new Error("Session expired.");
      const res = await createStaffAccount(token, {
        email: email.trim(),
        displayName: displayName.trim(),
        initialPassword,
      });
      setMessage(res.message);
      setEmail("");
      setDisplayName("");
      setInitialPassword("");
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create staff account.");
    } finally {
      setBusy(false);
    }
  }

  async function handleToggleDisable(uid: string, nextDisabled: boolean) {
    setError(null);
    setMessage(null);
    setBusy(true);
    try {
      const token = await getIdToken();
      if (!token) throw new Error("Session expired.");
      const res = await updateAdminUserOrPolicy(token, {
        action: "TOGGLE_DISABLED",
        uid,
        disabled: nextDisabled,
      });
      setMessage(res.message);
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Account update failed.");
    } finally {
      setBusy(false);
    }
  }

  async function handleResetPassword(uid: string) {
    const newPassword = resetPasswords[uid];
    if (!newPassword) return;
    setError(null);
    setMessage(null);
    setBusy(true);
    try {
      const token = await getIdToken();
      if (!token) throw new Error("Session expired.");
      const res = await updateAdminUserOrPolicy(token, {
        action: "RESET_PASSWORD",
        uid,
        newPassword,
      });
      setMessage(res.message);
      setResetPasswords((prev) => ({ ...prev, [uid]: "" }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Password reset failed.");
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(uid: string, userEmail: string) {
    if (!window.confirm(`Permanently delete staff account ${userEmail}?`)) return;
    setError(null);
    setMessage(null);
    setBusy(true);
    try {
      const token = await getIdToken();
      if (!token) throw new Error("Session expired.");
      const res = await deleteStaffAccount(token, uid);
      setMessage(res.message);
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSavePolicy(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setBusy(true);
    try {
      const token = await getIdToken();
      if (!token) throw new Error("Session expired.");
      const res = await updateAdminUserOrPolicy(token, {
        action: "UPDATE_STAFF_PERMISSIONS",
        ...policy,
        pendingAdminConfirmation: false,
      });
      if (res.staffPermissions) {
        setPolicy(res.staffPermissions);
        onPolicyChanged(res.staffPermissions);
      }
      setMessage(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save permissions.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ display: "grid", gap: "24px" }}>
      {error && (
        <div className="alert alert-danger" role="alert">
          <span>{error}</span>
        </div>
      )}
      {message && (
        <div className="alert alert-success" role="status">
          <span>{message}</span>
        </div>
      )}

      <div className="grid-2" style={{ alignItems: "start" }}>
        {/* Create Staff Account */}
        <form onSubmit={handleCreateStaff} className="card" style={{ display: "grid", gap: "14px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <UserPlus size={18} color="#9f632e" />
            <h3 style={{ margin: 0 }}>Create Staff Account</h3>
          </div>
          <p style={{ fontSize: "13.5px" }}>
            Staff accounts sign in with email and password (no MFA or email verification
            required). Passwords are stored strictly in Firebase Authentication, never in
            Firestore.
          </p>
          <div className="form-field">
            <label className="form-label" htmlFor="staff-name">Full Name</label>
            <input
              id="staff-name"
              className="form-input"
              placeholder="e.g., Meenakshi S."
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />
          </div>
          <div className="form-field">
            <label className="form-label" htmlFor="staff-email">Email Address</label>
            <input
              id="staff-email"
              type="email"
              className="form-input"
              placeholder="staff@thiruvalluvarvidhyashram.school"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="form-field">
            <label className="form-label" htmlFor="staff-pw">
              Initial Permanent Password
            </label>
            <input
              id="staff-pw"
              type="password"
              className="form-input"
              placeholder="Min 10 chars, upper, lower, digit"
              value={initialPassword}
              onChange={(e) => setInitialPassword(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>
            Create Staff Account
          </button>
        </form>

        {/* Staff Permissions Policy (Pending School Confirmation) */}
        <form onSubmit={handleSavePolicy} className="card card-muted" style={{ display: "grid", gap: "12px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <ShieldAlert size={18} color="#9f632e" />
            <h3 style={{ margin: 0 }}>Staff Enquiry Permissions Policy</h3>
          </div>
          <p style={{ fontSize: "13.5px" }}>
            By default, staff permissions to change enquiry status, edit details, and
            manage follow-up dates remain disabled pending final school policy
            confirmation. Administrators can configure them here:
          </p>
          <label className="consent-box">
            <input
              type="checkbox"
              checked={policy.staffCanChangeStatus}
              onChange={(e) =>
                setPolicy((p) => ({ ...p, staffCanChangeStatus: e.target.checked }))
              }
            />
            <span>Allow staff to change enquiry status</span>
          </label>
          <label className="consent-box">
            <input
              type="checkbox"
              checked={policy.staffCanEditEnquiryDetails}
              onChange={(e) =>
                setPolicy((p) => ({
                  ...p,
                  staffCanEditEnquiryDetails: e.target.checked,
                }))
              }
            />
            <span>Allow staff to edit guardian/student enquiry details</span>
          </label>
          <label className="consent-box">
            <input
              type="checkbox"
              checked={policy.staffCanManageFollowUpDates}
              onChange={(e) =>
                setPolicy((p) => ({
                  ...p,
                  staffCanManageFollowUpDates: e.target.checked,
                }))
              }
            />
            <span>Allow staff to schedule follow-up dates</span>
          </label>
          <label className="consent-box">
            <input
              type="checkbox"
              checked={policy.staffCanFlagDuplicates}
              onChange={(e) =>
                setPolicy((p) => ({
                  ...p,
                  staffCanFlagDuplicates: e.target.checked,
                }))
              }
            />
            <span>Allow staff to flag suspected duplicate enquiries for admin review</span>
          </label>
          <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>
            Save Policy to Server Settings
          </button>
        </form>
      </div>

      {/* Directory */}
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Role</th>
              <th>Status / Security</th>
              <th>Admin Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.uid}>
                <td>
                  <strong>{u.displayName}</strong>
                  <div style={{ fontSize: "13px", color: "var(--color-ink-muted)" }}>
                    {u.email}
                  </div>
                </td>
                <td>
                  <span className="meta-label" style={{ marginBottom: 0 }}>
                    {u.role.toUpperCase()}
                  </span>
                </td>
                <td style={{ fontSize: "13px" }}>
                  <div>{u.disabled ? "Disabled" : "Active"}</div>
                  {u.role === "admin" && (
                    <div style={{ color: "var(--color-ink-subtle)" }}>
                      Email verified: {u.emailVerified ? "Yes" : "No"} · MFA:{" "}
                      {u.mfaEnrolled ? "Enrolled" : "Pending"}
                    </div>
                  )}
                </td>
                <td>
                  {u.role === "staff" ? (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" }}>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        disabled={busy}
                        onClick={() => void handleToggleDisable(u.uid, !u.disabled)}
                      >
                        {u.disabled ? "Enable" : "Disable"}
                      </button>
                      <input
                        type="password"
                        className="form-input"
                        style={{ width: "180px", padding: "6px 10px", fontSize: "13px" }}
                        placeholder="New password..."
                        value={resetPasswords[u.uid] || ""}
                        onChange={(e) =>
                          setResetPasswords((prev) => ({
                            ...prev,
                            [u.uid]: e.target.value,
                          }))
                        }
                      />
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        disabled={busy || !(resetPasswords[u.uid] || "").length}
                        onClick={() => void handleResetPassword(u.uid)}
                      >
                        <KeyRound size={14} />
                        Reset PW
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        disabled={busy}
                        onClick={() => void handleDelete(u.uid, u.email)}
                      >
                        <Trash2 size={14} />
                        Delete
                      </button>
                    </div>
                  ) : (
                    <span style={{ fontSize: "12.5px", color: "var(--color-ink-subtle)" }}>
                      Protected Admin Account
                    </span>
                  )}
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr>
                <td colSpan={4}>No user profiles loaded yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

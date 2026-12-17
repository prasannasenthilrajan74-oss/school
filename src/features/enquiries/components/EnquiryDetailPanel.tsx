import { useState, type FormEvent } from "react";
import { AlertTriangle, RotateCcw, Trash2, X } from "lucide-react";
import { SCHOOL_INFO } from "../../../data/schoolInfo";
import {
  ENQUIRY_STATUS_LABELS,
  performEnquiryAction,
} from "../services/dashboardApi";
import type {
  EnquiryActivityRecord,
  EnquiryRecord,
  EnquiryStatus,
} from "../types/enquiry.types";
import type { StaffPermissionsPolicy, UserRole } from "../../auth/types/auth.types";

interface EnquiryDetailPanelProps {
  enquiry: EnquiryRecord;
  activities: EnquiryActivityRecord[];
  role: UserRole;
  staffPermissions: StaffPermissionsPolicy;
  getIdToken: () => Promise<string | null>;
  onUpdated: (message: string) => void;
  onClose: () => void;
}

export function EnquiryDetailPanel({
  enquiry,
  activities,
  role,
  staffPermissions,
  getIdToken,
  onUpdated,
  onClose,
}: EnquiryDetailPanelProps) {
  const isAdmin = role === "admin";
  const canChangeStatus = isAdmin || staffPermissions.staffCanChangeStatus;
  const canEditDetails = isAdmin || staffPermissions.staffCanEditEnquiryDetails;
  const canManageFollowUp = isAdmin || staffPermissions.staffCanManageFollowUpDates;
  const canFlagDuplicate = isAdmin || staffPermissions.staffCanFlagDuplicates;

  const [remark, setRemark] = useState("");
  const [status, setStatus] = useState<EnquiryStatus>(enquiry.status);
  const [followUpDate, setFollowUpDate] = useState(enquiry.followUpDate || "");
  const [dupTargetCode, setDupTargetCode] = useState("");
  const [dupReason, setDupReason] = useState("");

  const [editMode, setEditMode] = useState(false);
  const [guardianName, setGuardianName] = useState(enquiry.guardianName);
  const [mobileNumber, setMobileNumber] = useState(enquiry.mobileNumber);
  const [classApplyingFor, setClassApplyingFor] = useState(enquiry.classApplyingFor);
  const [academicYear, setAcademicYear] = useState(enquiry.academicYear);
  const [message, setMessage] = useState(enquiry.message);

  const [busy, setBusy] = useState(false);
  const [panelError, setPanelError] = useState<string | null>(null);
  const [confirmPermanent, setConfirmPermanent] = useState(false);

  async function runAction(payload: Record<string, unknown>, resetFn?: () => void) {
    setPanelError(null);
    setBusy(true);
    try {
      const token = await getIdToken();
      if (!token) throw new Error("Session token expired.");
      const res = await performEnquiryAction(token, {
        enquiryId: enquiry.id,
        ...payload,
      });
      resetFn?.();
      onUpdated(res.message);
    } catch (err) {
      setPanelError(err instanceof Error ? err.message : "Action failed.");
    } finally {
      setBusy(false);
    }
  }

  async function handleRemarkSubmit(e: FormEvent) {
    e.preventDefault();
    if (!remark.trim()) return;
    await runAction({ action: "ADD_REMARK", remark: remark.trim() }, () => setRemark(""));
  }

  async function handleFlagDuplicate(e: FormEvent) {
    e.preventDefault();
    if (!dupTargetCode.trim()) return;
    await runAction(
      {
        action: "FLAG_DUPLICATE",
        targetEnquiryCode: dupTargetCode.trim(),
        reason: dupReason.trim() || "Suspected duplicate guardian/student enquiry",
      },
      () => {
        setDupTargetCode("");
        setDupReason("");
      }
    );
  }

  async function handleEditDetailsSubmit(e: FormEvent) {
    e.preventDefault();
    await runAction(
      {
        action: "EDIT_DETAILS",
        guardianName,
        mobileNumber,
        classApplyingFor,
        academicYear,
        message,
      },
      () => setEditMode(false)
    );
  }

  return (
    <div className="card" style={{ display: "grid", gap: "20px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: "12px",
          borderBottom: "1px solid var(--color-border)",
          paddingBottom: "14px",
        }}
      >
        <div>
          <span className="meta-label">{enquiry.enquiryCode}</span>
          <h3 style={{ margin: "2px 0 4px" }}>{enquiry.guardianName}</h3>
          <div style={{ fontSize: "13.5px", color: "var(--color-ink-muted)" }}>
            {enquiry.mobileNumber} · {enquiry.classApplyingFor} ({enquiry.academicYear})
          </div>
          {enquiry.mergedIntoId && (
            <div className="alert alert-info" style={{ marginTop: "10px", padding: "8px 12px" }}>
              Merged into primary record ID: <code>{enquiry.mergedIntoId}</code> (original
              record preserved)
            </div>
          )}
          {enquiry.mergedFromIds.length > 0 && (
            <div className="alert alert-info" style={{ marginTop: "10px", padding: "8px 12px" }}>
              Primary record linked with merged records:{" "}
              <code>{enquiry.mergedFromIds.join(", ")}</code>
            </div>
          )}
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={onClose}>
          <X size={15} />
          Close
        </button>
      </div>

      {panelError && (
        <div className="alert alert-danger" role="alert">
          <span>{panelError}</span>
        </div>
      )}

      {/* Enquiry Message & Editable Details */}
      {!editMode ? (
        <div className="card card-muted" style={{ padding: "16px" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "8px",
            }}
          >
            <strong style={{ fontSize: "13px", color: "var(--color-navy)" }}>
              Enquiry Details &amp; Message
            </strong>
            {canEditDetails && !enquiry.isDeleted && (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setEditMode(true)}
              >
                Edit Details
              </button>
            )}
          </div>
          <p style={{ marginBottom: "8px" }}>{enquiry.message}</p>
          <div style={{ fontSize: "12.5px", color: "var(--color-ink-subtle)" }}>
            Source: {enquiry.source} · Consent logged:{" "}
            {new Date(enquiry.consentTimestamp).toLocaleString()}
          </div>
        </div>
      ) : (
        <form onSubmit={handleEditDetailsSubmit} className="card card-muted" style={{ display: "grid", gap: "12px" }}>
          <strong style={{ color: "var(--color-navy)" }}>Edit Enquiry Details (Logged)</strong>
          <div className="form-grid">
            <div className="form-field">
              <label className="form-label">Guardian Name</label>
              <input
                className="form-input"
                value={guardianName}
                onChange={(e) => setGuardianName(e.target.value)}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Mobile Number</label>
              <input
                className="form-input"
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value)}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Class</label>
              <select
                className="form-select"
                value={classApplyingFor}
                onChange={(e) => setClassApplyingFor(e.target.value)}
              >
                {SCHOOL_INFO.admissionsClassOptions.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label className="form-label">Academic Year</label>
              <select
                className="form-select"
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
              >
                {SCHOOL_INFO.academicYearOptions.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
            <div className="form-field form-field-full">
              <label className="form-label">Message</label>
              <textarea
                className="form-textarea"
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>
          </div>
          <div style={{ display: "flex", gap: "10px" }}>
            <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>
              Save Changes
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setEditMode(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Status & Follow-up controls (Role/Policy guarded) */}
      {!enquiry.isDeleted && (
        <div className="grid-2" style={{ gap: "14px" }}>
          <div className="card card-muted" style={{ padding: "14px" }}>
            <label className="form-label" htmlFor="detail-status">
              Enquiry Status
            </label>
            <div style={{ display: "flex", gap: "8px", marginTop: "6px" }}>
              <select
                id="detail-status"
                className="form-select"
                value={status}
                disabled={!canChangeStatus || busy}
                onChange={(e) => setStatus(e.target.value as EnquiryStatus)}
              >
                {(Object.keys(ENQUIRY_STATUS_LABELS) as EnquiryStatus[]).map((key) => (
                  <option key={key} value={key}>
                    {ENQUIRY_STATUS_LABELS[key]}
                  </option>
                ))}
              </select>
              {canChangeStatus && (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={busy}
                  onClick={() => void runAction({ action: "UPDATE_STATUS", status })}
                >
                  Save
                </button>
              )}
            </div>
            {!canChangeStatus && (
              <span className="field-hint">
                Locked for staff pending school permission policy confirmation.
              </span>
            )}
          </div>

          <div className="card card-muted" style={{ padding: "14px" }}>
            <label className="form-label" htmlFor="detail-followup">
              Follow-Up Date
            </label>
            <div style={{ display: "flex", gap: "8px", marginTop: "6px" }}>
              <input
                id="detail-followup"
                type="date"
                className="form-input"
                value={followUpDate}
                disabled={!canManageFollowUp || busy}
                onChange={(e) => setFollowUpDate(e.target.value)}
              />
              {canManageFollowUp && (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={busy}
                  onClick={() =>
                    void runAction({
                      action: "UPDATE_FOLLOW_UP",
                      followUpDate: followUpDate || null,
                    })
                  }
                >
                  Save
                </button>
              )}
            </div>
            {!canManageFollowUp && (
              <span className="field-hint">
                Locked for staff pending school permission policy confirmation.
              </span>
            )}
          </div>
        </div>
      )}

      {/* Add Call Remark (Staff & Admin) */}
      {!enquiry.isDeleted && (
        <form onSubmit={handleRemarkSubmit} style={{ display: "grid", gap: "10px" }}>
          <label className="form-label" htmlFor="detail-remark">
            Add Call Remark / Note
          </label>
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <input
              id="detail-remark"
              className="form-input"
              style={{ flex: "1 1 240px" }}
              placeholder="Record parent conversation summary or callback update..."
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
            />
            <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>
              Log Remark
            </button>
          </div>
        </form>
      )}

      {/* Flag Suspected Duplicate (Staff & Admin — never auto-merges) */}
      {!enquiry.isDeleted && canFlagDuplicate && (
        <form
          onSubmit={handleFlagDuplicate}
          className="card card-muted"
          style={{ padding: "14px", display: "grid", gap: "10px" }}
        >
          <strong style={{ fontSize: "13px", color: "var(--color-navy)" }}>
            Flag Possible Duplicate (Requires Admin Merge Approval)
          </strong>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <input
              className="form-input"
              style={{ flex: "1 1 160px" }}
              placeholder="Matching Enquiry ID (e.g. TVS-2026-A1B2C3)"
              value={dupTargetCode}
              onChange={(e) => setDupTargetCode(e.target.value)}
            />
            <input
              className="form-input"
              style={{ flex: "2 1 220px" }}
              placeholder="Reason (e.g. same parent mobile / child)"
              value={dupReason}
              onChange={(e) => setDupReason(e.target.value)}
            />
            <button type="submit" className="btn btn-outline btn-sm" disabled={busy}>
              Flag Duplicate
            </button>
          </div>
        </form>
      )}

      {/* Admin Deletion / Restoration Controls */}
      {isAdmin && (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "10px",
            justifyContent: "flex-end",
            borderTop: "1px solid var(--color-border)",
            paddingTop: "14px",
          }}
        >
          {!enquiry.isDeleted ? (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              disabled={busy}
              onClick={() => void runAction({ action: "SOFT_DELETE" })}
            >
              <Trash2 size={15} />
              Soft-Delete Enquiry
            </button>
          ) : (
            <>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled={busy}
                onClick={() => void runAction({ action: "RESTORE" })}
              >
                <RotateCcw size={15} />
                Restore Enquiry
              </button>
              {!confirmPermanent ? (
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  disabled={busy}
                  onClick={() => setConfirmPermanent(true)}
                >
                  <AlertTriangle size={15} />
                  Permanently Delete
                </button>
              ) : (
                <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                  <span style={{ fontSize: "12.5px", color: "var(--color-danger-ink)" }}>
                    Irreversible! Confirm?
                  </span>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    disabled={busy}
                    onClick={() =>
                      void runAction({
                        action: "PERMANENT_DELETE",
                        confirmPermanentDelete: true,
                      })
                    }
                  >
                    Yes, Permanently Delete
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => setConfirmPermanent(false)}
                  >
                    Cancel
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Chronological Immutable Activity History */}
      <div>
        <h4
          style={{
            fontFamily: "var(--font-serif)",
            color: "var(--color-navy)",
            margin: "0 0 10px",
          }}
        >
          Activity History ({activities.length})
        </h4>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Action</th>
                <th>Changes</th>
                <th>Actor</th>
              </tr>
            </thead>
            <tbody>
              {activities.map((act) => (
                <tr key={act.id}>
                  <td style={{ whiteSpace: "nowrap", fontSize: "12.5px" }}>
                    {new Date(act.timestamp).toLocaleString()}
                  </td>
                  <td>
                    <strong>{act.action}</strong>
                    {act.note && (
                      <div style={{ fontSize: "12.5px", color: "var(--color-ink-muted)" }}>
                        {act.note}
                      </div>
                    )}
                  </td>
                  <td style={{ fontSize: "13px" }}>
                    {act.fieldChanged && (
                      <div>
                        <code>{act.fieldChanged}</code>:{" "}
                        {act.previousValue ?? "—"} → {act.newValue ?? "—"}
                      </div>
                    )}
                  </td>
                  <td style={{ fontSize: "13px" }}>
                    {act.actorName} ({act.actorRole})
                  </td>
                </tr>
              ))}
              {activities.length === 0 && (
                <tr>
                  <td colSpan={4}>No activity entries recorded yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

import { useState } from "react";
import { Check, GitMerge, X } from "lucide-react";
import { resolveDuplicateReview } from "../services/dashboardApi";
import type { DuplicateReviewRecord } from "../types/enquiry.types";
import type { UserRole } from "../../auth/types/auth.types";

interface DuplicateReviewsPanelProps {
  reviews: DuplicateReviewRecord[];
  role: UserRole;
  getIdToken: () => Promise<string | null>;
  onResolved: (message: string) => void;
}

export function DuplicateReviewsPanel({
  reviews,
  role,
  getIdToken,
  onResolved,
}: DuplicateReviewsPanelProps) {
  const isAdmin = role === "admin";
  const [notesByReview, setNotesByReview] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleDecision(
    reviewId: string,
    decision: "APPROVE_MERGE" | "DISMISS"
  ) {
    setError(null);
    setBusyId(reviewId);
    try {
      const token = await getIdToken();
      if (!token) throw new Error("Authentication expired.");
      const res = await resolveDuplicateReview(token, {
        reviewId,
        decision,
        resolutionNotes: notesByReview[reviewId] || "",
      });
      onResolved(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to process review.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div style={{ display: "grid", gap: "16px" }}>
      <div className="alert alert-info">
        <GitMerge size={18} style={{ flexShrink: 0, marginTop: "2px" }} />
        <div>
          <strong>Duplicate Safety Policy:</strong> Possible duplicates are never
          automatically merged. Only an administrator can approve a merge, and both
          original enquiry IDs, remarks, and activity logs remain preserved.
        </div>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          <span>{error}</span>
        </div>
      )}

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Primary</th>
              <th>Flagged Duplicate</th>
              <th>Match Reason &amp; Flagged By</th>
              <th>Status</th>
              <th>Admin Resolution</th>
            </tr>
          </thead>
          <tbody>
            {reviews.map((rev) => (
              <tr key={rev.id}>
                <td><strong>{rev.primaryEnquiryCode}</strong></td>
                <td><strong>{rev.duplicateEnquiryCode}</strong></td>
                <td>
                  <div>{rev.matchReason}</div>
                  <div style={{ fontSize: "12.5px", color: "var(--color-ink-subtle)" }}>
                    Flagged by {rev.flaggedByName} ·{" "}
                    {new Date(rev.flaggedAt).toLocaleString()}
                  </div>
                </td>
                <td>
                  <span className="meta-label" style={{ marginBottom: 0 }}>
                    {rev.status}
                  </span>
                </td>
                <td>
                  {rev.status === "PENDING" ? (
                    isAdmin ? (
                      <div style={{ display: "grid", gap: "8px", minWidth: "240px" }}>
                        <input
                          className="form-input"
                          placeholder="Resolution note (optional)"
                          value={notesByReview[rev.id] || ""}
                          onChange={(e) =>
                            setNotesByReview((prev) => ({
                              ...prev,
                              [rev.id]: e.target.value,
                            }))
                          }
                        />
                        <div style={{ display: "flex", gap: "8px" }}>
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            disabled={busyId === rev.id}
                            onClick={() => void handleDecision(rev.id, "APPROVE_MERGE")}
                          >
                            <Check size={14} />
                            Approve Merge
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            disabled={busyId === rev.id}
                            onClick={() => void handleDecision(rev.id, "DISMISS")}
                          >
                            <X size={14} />
                            Dismiss
                          </button>
                        </div>
                      </div>
                    ) : (
                      <span style={{ fontSize: "13px", color: "var(--color-ink-subtle)" }}>
                        Awaiting admin review
                      </span>
                    )
                  ) : (
                    <div style={{ fontSize: "12.5px" }}>
                      <div>Reviewed by {rev.reviewedByName}</div>
                      {rev.resolutionNotes && (
                        <div style={{ color: "var(--color-ink-muted)" }}>
                          {rev.resolutionNotes}
                        </div>
                      )}
                    </div>
                  )}
                </td>
              </tr>
            ))}
            {reviews.length === 0 && (
              <tr>
                <td colSpan={5}>No duplicate reviews currently queued.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

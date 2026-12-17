import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Link, Navigate } from "react-router-dom";
import {
  AlertCircle,
  Download,
  GitMerge,
  Inbox,
  LogOut,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Users,
} from "lucide-react";
import { useAuth } from "../../features/auth/context/AuthContext";
import {
  ENQUIRY_STATUS_LABELS,
  fetchEnquiriesDashboard,
  fetchEnquiryDetail,
} from "../../features/enquiries/services/dashboardApi";
import type {
  DuplicateReviewRecord,
  EnquiryActivityRecord,
  EnquiryRecord,
  EnquiryStatus,
} from "../../features/enquiries/types/enquiry.types";
import { EnquiryDetailPanel } from "../../features/enquiries/components/EnquiryDetailPanel";
import { DuplicateReviewsPanel } from "../../features/enquiries/components/DuplicateReviewsPanel";
import { AdminUsersPanel } from "../../features/auth/components/AdminUsersPanel";
import { ExportBackupPanel } from "../../features/enquiries/components/ExportBackupPanel";
import { SCHOOL_INFO } from "../../data/schoolInfo";

type DashboardTab = "enquiries" | "duplicates" | "users" | "export";

export function RequireDashboardAuth({ children }: { children: ReactNode }) {
  const { loading, profile, emailVerificationRequired, mfaRequired, mfaSatisfied } =
    useAuth();

  if (loading) {
    return (
      <section className="section">
        <div className="container">
          <div className="card">Verifying authenticated school portal session...</div>
        </div>
      </section>
    );
  }

  if (!profile || emailVerificationRequired || (mfaRequired && !mfaSatisfied)) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

export function DashboardPage() {
  const { profile, staffPermissions, getIdToken, logout } = useAuth();
  const isAdmin = profile?.role === "admin";

  const [activeTab, setActiveTab] = useState<DashboardTab>("enquiries");
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [duplicateReviews, setDuplicateReviews] = useState<DuplicateReviewRecord[]>([]);
  const [localPermissions, setLocalPermissions] = useState(staffPermissions);

  const [includeDeleted, setIncludeDeleted] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  const [selectedEnquiry, setSelectedEnquiry] = useState<EnquiryRecord | null>(null);
  const [selectedActivities, setSelectedActivities] = useState<EnquiryActivityRecord[]>([]);

  const [loadingList, setLoadingList] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setError(null);
    setLoadingList(true);
    try {
      const token = await getIdToken();
      if (!token) return;
      const data = await fetchEnquiriesDashboard(token, {
        includeDeleted: isAdmin && includeDeleted,
        status: statusFilter,
        search: searchQuery,
      });
      setEnquiries(data.enquiries);
      setDuplicateReviews(data.duplicateReviews);
      setLocalPermissions(data.staffPermissions);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load dashboard data.");
    } finally {
      setLoadingList(false);
    }
  }, [getIdToken, isAdmin, includeDeleted, statusFilter, searchQuery]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  async function openDetail(id: string) {
    setError(null);
    try {
      const token = await getIdToken();
      if (!token) return;
      const res = await fetchEnquiryDetail(token, id);
      setSelectedEnquiry(res.enquiry);
      setSelectedActivities(res.activities);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load enquiry details.");
    }
  }

  async function handleDetailUpdated(msg: string) {
    setToast(msg);
    await loadDashboard();
    if (selectedEnquiry) {
      try {
        const token = await getIdToken();
        if (token) {
          const detail = await fetchEnquiryDetail(token, selectedEnquiry.id);
          setSelectedEnquiry(detail.enquiry);
          setSelectedActivities(detail.activities);
        }
      } catch {
        setSelectedEnquiry(null);
        setSelectedActivities([]);
      }
    }
  }

  const pendingDuplicatesCount = duplicateReviews.filter(
    (r) => r.status === "PENDING"
  ).length;

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="container site-header-inner">
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <span className="brand-crest-frame" style={{ width: "40px", height: "40px" }}>
              <img
                className="brand-crest"
                src="/images/school/school-crest-logo.jpg"
                alt="Thiruvalluvar Vidhyashram crest"
                width={38}
                height={38}
              />
            </span>
            <div>
              <div className="brand-title">
                {SCHOOL_INFO.name} — Enquiry Management
              </div>
              <div className="brand-subtitle">
                Signed in as <strong>{profile?.displayName}</strong> ({profile?.email}) ·{" "}
                <span style={{ fontWeight: 700, color: "var(--color-accent)" }}>
                  {isAdmin ? "ADMIN (MFA Verified)" : "STAFF"}
                </span>
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
            <Link className="btn btn-outline btn-sm" to="/">
              Public Website
            </Link>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => void logout()}
            >
              <LogOut size={15} />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="section" style={{ paddingTop: "28px" }}>
        <div className="container" style={{ display: "grid", gap: "20px" }}>
          {!isAdmin && (
            <div className="alert alert-info">
              <ShieldCheck size={18} style={{ flexShrink: 0, marginTop: "2px" }} />
              <div>
                <strong>Staff Access Scope:</strong> You can view active enquiries,
                inspect activity logs, add call remarks, and flag suspected duplicates.
                {(!localPermissions.staffCanChangeStatus ||
                  !localPermissions.staffCanEditEnquiryDetails ||
                  !localPermissions.staffCanManageFollowUpDates) &&
                  " Status changes, enquiry detail edits, and follow-up date changes remain restricted pending school confirmation."}
              </div>
            </div>
          )}

          {toast && (
            <div className="alert alert-success" role="status">
              <span>{toast}</span>
            </div>
          )}
          {error && (
            <div className="alert alert-danger" role="alert">
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: "2px" }} />
              <span>{error}</span>
            </div>
          )}

          {/* Role-filtered Navigation Tabs */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
            <button
              type="button"
              className={
                activeTab === "enquiries" ? "btn btn-primary btn-sm" : "btn btn-outline btn-sm"
              }
              onClick={() => setActiveTab("enquiries")}
            >
              <Inbox size={15} />
              Enquiries ({enquiries.length})
            </button>

            <button
              type="button"
              className={
                activeTab === "duplicates" ? "btn btn-primary btn-sm" : "btn btn-outline btn-sm"
              }
              onClick={() => setActiveTab("duplicates")}
            >
              <GitMerge size={15} />
              Duplicate Reviews ({pendingDuplicatesCount} pending)
            </button>

            {isAdmin && (
              <>
                <button
                  type="button"
                  className={
                    activeTab === "users" ? "btn btn-primary btn-sm" : "btn btn-outline btn-sm"
                  }
                  onClick={() => setActiveTab("users")}
                >
                  <Users size={15} />
                  Staff &amp; Permissions
                </button>
                <button
                  type="button"
                  className={
                    activeTab === "export" ? "btn btn-primary btn-sm" : "btn btn-outline btn-sm"
                  }
                  onClick={() => setActiveTab("export")}
                >
                  <Download size={15} />
                  Excel Export &amp; Backups
                </button>
              </>
            )}
          </div>

          {activeTab === "enquiries" && (
            <div style={{ display: "grid", gap: "20px" }}>
              {/* Filters */}
              <div
                className="card"
                style={{
                  padding: "16px",
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "12px",
                  alignItems: "center",
                }}
              >
                <div style={{ position: "relative", flex: "1 1 240px" }}>
                  <Search
                    size={15}
                    style={{
                      position: "absolute",
                      left: "11px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      color: "var(--color-ink-subtle)",
                    }}
                  />
                  <input
                    className="form-input"
                    style={{ paddingLeft: "34px" }}
                    placeholder="Search Enquiry ID, Guardian Name, Mobile, or Class..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                <select
                  className="form-select"
                  style={{ width: "180px" }}
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  aria-label="Filter by status"
                >
                  <option value="ALL">All Statuses</option>
                  {(Object.keys(ENQUIRY_STATUS_LABELS) as EnquiryStatus[]).map((key) => (
                    <option key={key} value={key}>
                      {ENQUIRY_STATUS_LABELS[key]}
                    </option>
                  ))}
                </select>

                {isAdmin && (
                  <button
                    type="button"
                    className={
                      includeDeleted ? "btn btn-danger btn-sm" : "btn btn-outline btn-sm"
                    }
                    onClick={() => {
                      setSelectedEnquiry(null);
                      setIncludeDeleted((prev) => !prev);
                    }}
                  >
                    <Trash2 size={14} />
                    {includeDeleted ? "Showing Soft-Deleted" : "View Deleted Enquiries"}
                  </button>
                )}

                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => void loadDashboard()}
                  disabled={loadingList}
                >
                  <RefreshCw size={14} />
                  Refresh
                </button>
              </div>

              {/* Detail Panel when selected */}
              {selectedEnquiry && profile && (
                <EnquiryDetailPanel
                  enquiry={selectedEnquiry}
                  activities={selectedActivities}
                  role={profile.role}
                  staffPermissions={localPermissions}
                  getIdToken={getIdToken}
                  onUpdated={(msg) => void handleDetailUpdated(msg)}
                  onClose={() => {
                    setSelectedEnquiry(null);
                    setSelectedActivities([]);
                  }}
                />
              )}

              {/* Enquiries Table */}
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Enquiry ID</th>
                      <th>Guardian &amp; Mobile</th>
                      <th>Class &amp; Year</th>
                      <th>Status</th>
                      <th>Latest Remark</th>
                      <th>Submitted</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {enquiries.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <strong>{item.enquiryCode}</strong>
                          {item.possibleDuplicateOf.length > 0 && (
                            <div
                              style={{
                                fontSize: "11.5px",
                                color: "var(--color-warning-ink)",
                                fontWeight: 600,
                              }}
                            >
                              Possible duplicate flagged
                            </div>
                          )}
                        </td>
                        <td>
                          <strong>{item.guardianName}</strong>
                          <div style={{ fontSize: "13px", color: "var(--color-ink-muted)" }}>
                            {item.mobileNumber}
                          </div>
                        </td>
                        <td>
                          {item.classApplyingFor}
                          <div style={{ fontSize: "12.5px", color: "var(--color-ink-subtle)" }}>
                            {item.academicYear}
                          </div>
                        </td>
                        <td>
                          <span className={`status-pill status-${item.status}`}>
                            {ENQUIRY_STATUS_LABELS[item.status]}
                          </span>
                        </td>
                        <td style={{ maxWidth: "260px", fontSize: "13px" }}>
                          {item.remarksSummary || (
                            <span style={{ color: "var(--color-ink-subtle)" }}>
                              No remarks yet
                            </span>
                          )}
                        </td>
                        <td style={{ fontSize: "12.5px", whiteSpace: "nowrap" }}>
                          {new Date(item.createdAt).toLocaleDateString()}
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => void openDetail(item.id)}
                          >
                            Inspect
                          </button>
                        </td>
                      </tr>
                    ))}
                    {enquiries.length === 0 && (
                      <tr>
                        <td colSpan={7}>
                          {loadingList
                            ? "Loading enquiries..."
                            : includeDeleted
                              ? "No soft-deleted enquiries found."
                              : "No active enquiries match the current filter."}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "duplicates" && profile && (
            <DuplicateReviewsPanel
              reviews={duplicateReviews}
              role={profile.role}
              getIdToken={getIdToken}
              onResolved={(msg) => {
                setToast(msg);
                void loadDashboard();
              }}
            />
          )}

          {activeTab === "users" && isAdmin && (
            <AdminUsersPanel
              getIdToken={getIdToken}
              initialPermissions={localPermissions}
              onPolicyChanged={(nextPolicy) => setLocalPermissions(nextPolicy)}
            />
          )}

          {activeTab === "export" && isAdmin && (
            <ExportBackupPanel getIdToken={getIdToken} />
          )}
        </div>
      </main>
    </div>
  );
}

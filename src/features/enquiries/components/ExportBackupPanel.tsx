import { useState } from "react";
import { AlertCircle, Download, HardDrive } from "lucide-react";
import { downloadEnquiriesExcel } from "../services/dashboardApi";

interface ExportBackupPanelProps {
  getIdToken: () => Promise<string | null>;
}

export function ExportBackupPanel({ getIdToken }: ExportBackupPanelProps) {
  const [includeDeleted, setIncludeDeleted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  async function handleExport() {
    setError(null);
    setStatus(null);
    setBusy(true);
    try {
      const token = await getIdToken();
      if (!token) throw new Error("Authentication expired.");
      await downloadEnquiriesExcel(token, includeDeleted);
      setStatus("Excel workbook generated and downloaded.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Export failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ display: "grid", gap: "20px" }}>
      <div className="card">
        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
          <Download size={19} color="#9f632e" />
          <h3 style={{ margin: 0 }}>Admin Excel (.xlsx) Export</h3>
        </div>
        <p style={{ marginBottom: "16px" }}>
          Generates a multi-sheet Excel workbook containing Enquiries, Complete Activity
          History, Duplicate Reviews, and Export Metadata via the protected server
          endpoint.
        </p>

        {error && (
          <div className="alert alert-danger" style={{ marginBottom: "14px" }}>
            <span>{error}</span>
          </div>
        )}
        {status && (
          <div className="alert alert-success" style={{ marginBottom: "14px" }}>
            <span>{status}</span>
          </div>
        )}

        <label className="consent-box" style={{ marginBottom: "16px" }}>
          <input
            type="checkbox"
            checked={includeDeleted}
            onChange={(e) => setIncludeDeleted(e.target.checked)}
          />
          <span>
            Include soft-deleted enquiries (excluded by default for standard reporting)
          </span>
        </label>

        <button
          type="button"
          className="btn btn-primary"
          disabled={busy}
          onClick={() => void handleExport()}
        >
          <Download size={16} />
          {busy ? "Generating .xlsx Workbook..." : "Download Enquiries Excel (.xlsx)"}
        </button>
      </div>

      <div className="card card-muted">
        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
          <HardDrive size={19} color="#18334a" />
          <h3 style={{ margin: 0 }}>Phase 1 Backup Strategy &amp; Free-Tier Limitation</h3>
        </div>
        <div className="alert alert-warning" style={{ marginBottom: "14px" }}>
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: "2px" }} />
          <div>
            <strong>Important Distinction:</strong> An Excel export provides spreadsheet
            archival of enquiry records and activity history, but it does{" "}
            <strong>not</strong> provide a complete Firestore database restoration (such
            as Firebase Auth UIDs, document IDs, system settings, or point-in-time
            recovery).
          </div>
        </div>
        <ul className="clean-list">
          <li>
            <strong>Phase 1 (Firebase Free / Spark Tier):</strong> Administrators perform
            scheduled weekly manual Excel exports (including soft-deleted records if
            needed) and store encrypted copies offline in institutional drives.
          </li>
          <li>
            <strong>Automated Firestore Backups (Paid Upgrade Required):</strong> Managed
            Cloud Firestore scheduled exports (<code>gcloud firestore export</code>) and
            Point-in-Time Recovery (PITR) require upgrading Firebase to the{" "}
            <strong>Blaze (Pay-as-you-go)</strong> billing plan with a Cloud Storage
            bucket. See <code>docs/backup-strategy.md</code> for the full manual backup
            and recovery SOP.
          </li>
        </ul>
      </div>
    </div>
  );
}

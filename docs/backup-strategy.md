# Backup & Archival Strategy

## Important Clarification: Excel Export vs. Full Firestore Backup

- **What Excel Export Does**: The Admin-only `.xlsx` export (`/api/enquiries/export`) exports all enquiry fields, chronological activity history, duplicate-review records, and export metadata into a readable multi-sheet spreadsheet.
- **What Excel Export Does NOT Do**: It is **not** a complete Firestore database snapshot and cannot automatically restore Firebase Authentication user UIDs, exact Firestore document IDs/references, security settings, or point-in-time state.

## Phase 1 Manual Backup Procedure (Free-Tier Compatible)

1. Every **Friday before office closing** (or ahead of major admissions cycles), an MFA-verified Administrator signs into `/dashboard` → **Excel Export & Backups**.
2. Check **"Include soft-deleted enquiries"** so the archive captures both active and soft-deleted records.
3. Click **Download Enquiries Excel (.xlsx)**.
4. Store the downloaded file (`thiruvalluvar-enquiries-YYYY-MM-DD.xlsx`) in an access-restricted institutional backup folder (encrypted drive / restricted school Google Drive folder accessible only to Principal & Correspondent), keeping at least the last 12 weekly snapshots.
5. Keep exported `firebase/firestore.rules`, `firebase/firestore.indexes.json`, and repository source code version-controlled in Git.

## Automated Cloud Backups (Paid Firebase Blaze Plan Required)

- Firebase's **Spark (free)** plan does not include automated managed Firestore exports (`gcloud firestore export`) or Point-in-Time Recovery (PITR).
- If the school later upgrades Firebase to the **Blaze (pay-as-you-go)** plan and creates a Google Cloud Storage bucket, configure scheduled daily exports via Cloud Scheduler + `gcloud firestore export gs://<backup-bucket>` and enable Firestore PITR for 7-day recovery granularity.

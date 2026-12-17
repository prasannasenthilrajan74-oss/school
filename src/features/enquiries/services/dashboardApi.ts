import type {
  DuplicateReviewRecord,
  EnquiryActivityRecord,
  EnquiryRecord,
  EnquiryStatus,
} from "../types/enquiry.types";
import type { AppUserProfile, StaffPermissionsPolicy } from "../../auth/types/auth.types";

async function authedJson<T>(
  url: string,
  token: string,
  init: RequestInit = {}
): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(init.headers || {}),
    },
  });
  const data = (await res.json()) as T & { ok?: boolean; message?: string };
  if (!res.ok) {
    throw new Error(data.message || `Request failed (${res.status})`);
  }
  return data;
}

export async function fetchEnquiriesDashboard(
  token: string,
  params: { includeDeleted?: boolean; status?: string; search?: string } = {}
): Promise<{
  enquiries: EnquiryRecord[];
  duplicateReviews: DuplicateReviewRecord[];
  staffPermissions: StaffPermissionsPolicy;
}> {
  const qs = new URLSearchParams();
  if (params.includeDeleted) qs.set("includeDeleted", "true");
  if (params.status && params.status !== "ALL") qs.set("status", params.status);
  if (params.search) qs.set("search", params.search);
  return authedJson(`/api/enquiries/list?${qs.toString()}`, token);
}

export async function fetchEnquiryDetail(
  token: string,
  id: string
): Promise<{ enquiry: EnquiryRecord; activities: EnquiryActivityRecord[] }> {
  return authedJson(`/api/enquiries/detail?id=${encodeURIComponent(id)}`, token);
}

export async function performEnquiryAction(
  token: string,
  payload: Record<string, unknown>
): Promise<{ ok: boolean; message: string }> {
  return authedJson("/api/enquiries/update", token, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function resolveDuplicateReview(
  token: string,
  payload: {
    reviewId: string;
    decision: "APPROVE_MERGE" | "DISMISS";
    resolutionNotes: string;
  }
): Promise<{ ok: boolean; message: string }> {
  return authedJson("/api/enquiries/merge-duplicate", token, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function downloadEnquiriesExcel(
  token: string,
  includeDeleted: boolean
): Promise<void> {
  const res = await fetch(
    `/api/enquiries/export?includeDeleted=${includeDeleted ? "true" : "false"}`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(err.message || "Failed to generate Excel export.");
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `thiruvalluvar-enquiries-${new Date().toISOString().slice(0, 10)}.xlsx`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export async function fetchAdminUsers(
  token: string
): Promise<{ users: AppUserProfile[]; staffPermissions: StaffPermissionsPolicy }> {
  return authedJson("/api/admin/users", token);
}

export async function createStaffAccount(
  token: string,
  payload: { email: string; displayName: string; initialPassword: string }
): Promise<{ ok: boolean; message: string }> {
  return authedJson("/api/admin/users", token, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateAdminUserOrPolicy(
  token: string,
  payload: Record<string, unknown>
): Promise<{ ok: boolean; message: string; staffPermissions?: StaffPermissionsPolicy }> {
  return authedJson("/api/admin/users", token, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export async function deleteStaffAccount(
  token: string,
  uid: string
): Promise<{ ok: boolean; message: string }> {
  return authedJson(`/api/admin/users?uid=${encodeURIComponent(uid)}`, token, {
    method: "DELETE",
  });
}

export const ENQUIRY_STATUS_LABELS: Record<EnquiryStatus, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  IN_PROGRESS: "In Progress",
  VISIT_SCHEDULED: "Visit Scheduled",
  ADMITTED: "Admitted",
  CLOSED: "Closed",
};

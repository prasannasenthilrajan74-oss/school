import type { CreateEnquiryPayload, CreateEnquiryResponse } from "../types/enquiry.types";
import { fetchAppCheckHeaderToken } from "../../../lib/firebase/client";

/**
 * Submits an admission enquiry to the server-side API route (/api/enquiries/submit).
 * Never fakes success when the backend endpoint is unavailable or unconfigured.
 */
export async function submitEnquiry(
  payload: CreateEnquiryPayload
): Promise<CreateEnquiryResponse> {
  const appCheckToken = await fetchAppCheckHeaderToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (appCheckToken) {
    headers["X-Firebase-AppCheck"] = appCheckToken;
  }

  const response = await fetch("/api/enquiries/submit", {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
  });

  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    return {
      ok: false,
      message:
        "Enquiry submission endpoint is not connected in this static preview. Please call +91 96261 37777 or deploy with the Vercel /api backend.",
      error: `HTTP ${response.status} non-JSON response`,
    };
  }

  const data = (await response.json()) as CreateEnquiryResponse;
  if (!response.ok || !data.ok) {
    return {
      ok: false,
      message: data.message || "Unable to submit enquiry right now. Please try again.",
      error: data.error || `HTTP ${response.status}`,
    };
  }

  return data;
}

export type EnquiryStatus =
  | "NEW"
  | "CONTACTED"
  | "IN_PROGRESS"
  | "VISIT_SCHEDULED"
  | "ADMITTED"
  | "CLOSED";

export type EnquirySource = "CONTACT_PAGE" | "HOMEPAGE_SECTION" | "CHATBOT_FALLBACK";

export interface EnquiryRecord {
  id: string;
  enquiryCode: string;
  guardianName: string;
  mobileNumber: string;
  normalizedMobile: string;
  classApplyingFor: string;
  academicYear: string;
  message: string;
  privacyConsent: boolean;
  consentTimestamp: string;
  source: EnquirySource;
  status: EnquiryStatus;
  followUpDate: string | null;
  remarksSummary: string;
  possibleDuplicateOf: string[];
  duplicateFlaggedBy: string | null;
  duplicateFlaggedAt: string | null;
  mergedIntoId: string | null;
  mergedFromIds: string[];
  isDeleted: boolean;
  deletedAt: string | null;
  deletedBy: string | null;
  createdAt: string;
  updatedAt: string;
  lastUpdatedBy: string | null;
}

export type ActivityAction =
  | "CREATED"
  | "STATUS_CHANGED"
  | "REMARK_ADDED"
  | "DETAILS_EDITED"
  | "FOLLOW_UP_UPDATED"
  | "DUPLICATE_FLAGGED"
  | "DUPLICATE_MERGED"
  | "DUPLICATE_DISMISSED"
  | "SOFT_DELETED"
  | "RESTORED";

export interface EnquiryActivityRecord {
  id: string;
  enquiryId: string;
  enquiryCode: string;
  action: ActivityAction;
  fieldChanged: string | null;
  previousValue: string | null;
  newValue: string | null;
  note: string | null;
  actorUid: string;
  actorEmail: string;
  actorName: string;
  actorRole: "admin" | "staff" | "public_applicant" | "system";
  timestamp: string;
}

export type DuplicateReviewStatus = "PENDING" | "APPROVED_MERGED" | "DISMISSED";

export interface DuplicateReviewRecord {
  id: string;
  primaryEnquiryId: string;
  duplicateEnquiryId: string;
  primaryEnquiryCode: string;
  duplicateEnquiryCode: string;
  matchReason: string;
  status: DuplicateReviewStatus;
  flaggedByUid: string;
  flaggedByName: string;
  flaggedAt: string;
  reviewedByUid: string | null;
  reviewedByName: string | null;
  reviewedAt: string | null;
  resolutionNotes: string | null;
}

export interface CreateEnquiryPayload {
  guardianName: string;
  mobileNumber: string;
  classApplyingFor: string;
  academicYear: string;
  message: string;
  privacyConsent: boolean;
  source: EnquirySource;
  captchaToken?: string;
  appCheckToken?: string;
  websiteHoneypot?: string;
}

export interface CreateEnquiryResponse {
  ok: boolean;
  enquiryCode?: string;
  enquiryId?: string;
  possibleDuplicateDetected?: boolean;
  message: string;
  error?: string;
}

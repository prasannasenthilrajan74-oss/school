export type UserRole = "admin" | "staff";

export interface StaffPermissionsPolicy {
  /**
   * Unresolved school confirmation:
   * - Staff can view enquiries, enquiry history, and add call remarks.
   * - Changing status, editing guardian details, and managing follow-up dates
   *   remain disabled by default until school administration confirms final policy.
   */
  staffCanChangeStatus: boolean;
  staffCanEditEnquiryDetails: boolean;
  staffCanManageFollowUpDates: boolean;
  staffCanFlagDuplicates: boolean;
}

export interface AppUserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  disabled: boolean;
  emailVerified: boolean;
  mfaEnrolled: boolean;
  createdAt: string;
  createdBy: string | null;
  lastUpdatedAt: string;
}

export const DEFAULT_STAFF_PERMISSIONS: StaffPermissionsPolicy = {
  staffCanChangeStatus: false,
  staffCanEditEnquiryDetails: false,
  staffCanManageFollowUpDates: false,
  staffCanFlagDuplicates: true,
};

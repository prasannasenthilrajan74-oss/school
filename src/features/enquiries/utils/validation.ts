import { SCHOOL_INFO } from "../../../data/schoolInfo";
import type { CreateEnquiryPayload } from "../types/enquiry.types";

export interface EnquiryValidationErrors {
  guardianName?: string;
  mobileNumber?: string;
  classApplyingFor?: string;
  academicYear?: string;
  message?: string;
  privacyConsent?: string;
}

const CONTROL_OR_TAG_PATTERN = /[<>]/;

export function sanitizePlainText(value: string): string {
  return value.replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s+/g, " ").trim();
}

export function normalizeIndianMobile(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith("0")) {
    return digits.slice(1);
  }
  return digits;
}

export function isValidIndianMobile(raw: string): boolean {
  const normalized = normalizeIndianMobile(raw);
  return /^[6-9]\d{9}$/.test(normalized);
}

export function validateEnquiryForm(
  input: Omit<CreateEnquiryPayload, "source">
): EnquiryValidationErrors {
  const errors: EnquiryValidationErrors = {};
  const guardianName = sanitizePlainText(input.guardianName);
  const message = input.message.trim();

  if (!guardianName) {
    errors.guardianName = "Please enter the parent or guardian's full name.";
  } else if (guardianName.length < 2 || guardianName.length > 100) {
    errors.guardianName = "Name must be between 2 and 100 characters.";
  } else if (CONTROL_OR_TAG_PATTERN.test(guardianName)) {
    errors.guardianName = "Please remove '<' or '>' characters from the name.";
  }

  if (!input.mobileNumber.trim()) {
    errors.mobileNumber = "Please enter a valid 10-digit Indian mobile number.";
  } else if (!isValidIndianMobile(input.mobileNumber)) {
    errors.mobileNumber =
      "Enter a valid 10-digit Indian mobile number (starting with 6–9, with or without +91).";
  }

  if (
    !input.classApplyingFor ||
    !SCHOOL_INFO.admissionsClassOptions.includes(
      input.classApplyingFor as (typeof SCHOOL_INFO.admissionsClassOptions)[number]
    )
  ) {
    errors.classApplyingFor = "Please select the class seeking admission.";
  }

  if (
    !input.academicYear ||
    !SCHOOL_INFO.academicYearOptions.includes(
      input.academicYear as (typeof SCHOOL_INFO.academicYearOptions)[number]
    )
  ) {
    errors.academicYear = "Please select the target academic year.";
  }

  if (!message) {
    errors.message = "Please briefly describe your admission enquiry or questions.";
  } else if (message.length < 10) {
    errors.message = "Please enter at least 10 characters so our admissions desk can assist.";
  } else if (message.length > 1500) {
    errors.message = "Enquiry message must be 1,500 characters or fewer.";
  } else if (CONTROL_OR_TAG_PATTERN.test(message)) {
    errors.message = "HTML angle brackets ('<' or '>') are not permitted in enquiry messages.";
  }

  if (!input.privacyConsent) {
    errors.privacyConsent =
      "Mandatory privacy consent is required to record and respond to your enquiry.";
  }

  return errors;
}

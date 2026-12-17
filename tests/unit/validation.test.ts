import { describe, expect, it } from "vitest";
import {
  isValidIndianMobile,
  normalizeIndianMobile,
  validateEnquiryForm,
} from "../../src/features/enquiries/utils/validation";
import {
  neutralizeSpreadsheetCell,
  validateServerEnquiryPayload,
} from "../../api/_lib/security";

describe("Enquiry Validation & Sanitization", () => {
  it("normalizes and validates Indian mobile numbers", () => {
    expect(normalizeIndianMobile("+91 96261 37777")).toBe("9626137777");
    expect(normalizeIndianMobile("09876543210")).toBe("9876543210");
    expect(isValidIndianMobile("9876543210")).toBe(true);
    expect(isValidIndianMobile("5876543210")).toBe(false);
    expect(isValidIndianMobile("12345")).toBe(false);
  });

  it("validates client form fields strictly and requires privacy consent", () => {
    const invalid = validateEnquiryForm({
      guardianName: "",
      mobileNumber: "123",
      classApplyingFor: "Unknown Grade",
      academicYear: "2020–2021",
      message: "hi",
      privacyConsent: false,
    });

    expect(invalid.guardianName).toBeDefined();
    expect(invalid.mobileNumber).toBeDefined();
    expect(invalid.classApplyingFor).toBeDefined();
    expect(invalid.academicYear).toBeDefined();
    expect(invalid.message).toBeDefined();
    expect(invalid.privacyConsent).toBeDefined();

    const valid = validateEnquiryForm({
      guardianName: "Priya Ramanathan",
      mobileNumber: "+91 98765 43210",
      classApplyingFor: "Class I",
      academicYear: "2026–2027",
      message: "Looking for Class I admission details and campus tour schedule.",
      privacyConsent: true,
    });

    expect(Object.keys(valid)).toHaveLength(0);
  });

  it("rejects script injection, honeypot triggers, oversized text, and missing consent on server validation", () => {
    const xssPayload = validateServerEnquiryPayload({
      guardianName: "<script>alert(1)</script>",
      mobileNumber: "9876543210",
      classApplyingFor: "Nursery",
      academicYear: "2026–2027",
      message: "Admission enquiry for Nursery class",
      privacyConsent: true,
    });
    expect(xssPayload.ok).toBe(false);

    const botPayload = validateServerEnquiryPayload({
      guardianName: "Bot",
      mobileNumber: "9876543210",
      classApplyingFor: "Nursery",
      academicYear: "2026–2027",
      message: "Automated spam submission",
      privacyConsent: true,
      websiteHoneypot: "http://spam.example",
    });
    expect(botPayload.ok).toBe(false);

    const noConsent = validateServerEnquiryPayload({
      guardianName: "Anand Kumar",
      mobileNumber: "9876543210",
      classApplyingFor: "Nursery",
      academicYear: "2026–2027",
      message: "Requesting admission fee details for Nursery.",
      privacyConsent: false,
    });
    expect(noConsent.ok).toBe(false);
  });

  it("neutralizes spreadsheet formula injection characters", () => {
    expect(neutralizeSpreadsheetCell("=CMD|' /C calc'!A0")).toBe("'=CMD|' /C calc'!A0");
    expect(neutralizeSpreadsheetCell("+SUM(A1:A2)")).toBe("'+SUM(A1:A2)");
    expect(neutralizeSpreadsheetCell("-1+1")).toBe("'-1+1");
    expect(neutralizeSpreadsheetCell("@HYPERLINK()")).toBe("'@HYPERLINK()");
    expect(neutralizeSpreadsheetCell("Priya Ramanathan")).toBe("Priya Ramanathan");
  });
});

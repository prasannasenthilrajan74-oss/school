import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, CheckCircle2, Loader2, Send } from "lucide-react";
import { SCHOOL_INFO } from "../../../data/schoolInfo";
import type { EnquirySource } from "../types/enquiry.types";
import {
  sanitizePlainText,
  validateEnquiryForm,
  type EnquiryValidationErrors,
} from "../utils/validation";
import { submitEnquiry } from "../services/enquiryApi";

interface EnquiryFormProps {
  source: EnquirySource;
  defaultClass?: string;
  heading?: string;
}

export function EnquiryForm({
  source,
  defaultClass = "",
  heading = "Admissions Enquiry Form",
}: EnquiryFormProps) {
  const [guardianName, setGuardianName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [classApplyingFor, setClassApplyingFor] = useState(defaultClass);
  const [academicYear, setAcademicYear] = useState<string>(
    SCHOOL_INFO.academicYearOptions[0]
  );
  const [message, setMessage] = useState("");
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [websiteHoneypot, setWebsiteHoneypot] = useState("");

  const [errors, setErrors] = useState<EnquiryValidationErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<{
    type: "success" | "error";
    title: string;
    detail: string;
    enquiryCode?: string;
  } | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitResult(null);

    const validationErrors = validateEnquiryForm({
      guardianName,
      mobileNumber,
      classApplyingFor,
      academicYear,
      message,
      privacyConsent,
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const response = await submitEnquiry({
        guardianName: sanitizePlainText(guardianName),
        mobileNumber: mobileNumber.trim(),
        classApplyingFor,
        academicYear,
        message: message.trim(),
        privacyConsent,
        source,
        websiteHoneypot,
      });

      if (!response.ok) {
        setSubmitResult({
          type: "error",
          title: "Submission could not be completed",
          detail: response.message,
        });
        return;
      }

      setSubmitResult({
        type: "success",
        title: "Admission enquiry received",
        detail: response.message,
        enquiryCode: response.enquiryCode,
      });

      setGuardianName("");
      setMobileNumber("");
      setClassApplyingFor("");
      setMessage("");
      setPrivacyConsent(false);
    } catch {
      setSubmitResult({
        type: "error",
        title: "Network error",
        detail:
          "Could not reach the enquiry server. Please verify your connection or call the school office directly.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="form-card" id="enquiry-form">
      <h3
        style={{
          fontFamily: "var(--font-serif)",
          color: "var(--color-navy)",
          fontSize: "24px",
          margin: "0 0 6px",
        }}
      >
        {heading}
      </h3>
      <p style={{ color: "var(--color-ink-muted)", fontSize: "14px", margin: "0 0 20px" }}>
        Share your child&apos;s prospective grade and contact details. Our admissions team
        responds during school office hours (Mon–Sat, 8:30 AM – 6:00 PM).
      </p>

      {submitResult && (
        <div
          role={submitResult.type === "error" ? "alert" : "status"}
          className={
            submitResult.type === "success"
              ? "alert alert-success"
              : "alert alert-danger"
          }
          style={{ marginBottom: "18px" }}
        >
          {submitResult.type === "success" ? (
            <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: "2px" }} />
          ) : (
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: "2px" }} />
          )}
          <div>
            <strong>{submitResult.title}</strong>
            {submitResult.enquiryCode && (
              <div style={{ fontWeight: 700, marginTop: "3px" }}>
                Reference ID: {submitResult.enquiryCode}
              </div>
            )}
            <div style={{ marginTop: "3px" }}>{submitResult.detail}</div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        {/* Honeypot anti-spam field hidden from assistive & sighted users */}
        <div className="sr-only" aria-hidden="true">
          <label htmlFor={`website-${source}`}>Leave this field blank</label>
          <input
            id={`website-${source}`}
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={websiteHoneypot}
            onChange={(e) => setWebsiteHoneypot(e.target.value)}
          />
        </div>

        <div className="form-grid">
          <div className="form-field">
            <label className="form-label" htmlFor={`guardianName-${source}`}>
              Parent / Guardian Name<span className="required-mark">*</span>
            </label>
            <input
              id={`guardianName-${source}`}
              name="guardianName"
              type="text"
              autoComplete="name"
              placeholder="e.g., Priya Ramanathan"
              className={errors.guardianName ? "form-input has-error" : "form-input"}
              value={guardianName}
              onChange={(e) => setGuardianName(e.target.value)}
              aria-invalid={Boolean(errors.guardianName)}
              maxLength={100}
            />
            {errors.guardianName && (
              <span className="field-error">{errors.guardianName}</span>
            )}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor={`mobileNumber-${source}`}>
              Mobile Number<span className="required-mark">*</span>
            </label>
            <input
              id={`mobileNumber-${source}`}
              name="mobileNumber"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="+91 98XXX XXXXX"
              className={errors.mobileNumber ? "form-input has-error" : "form-input"}
              value={mobileNumber}
              onChange={(e) => setMobileNumber(e.target.value)}
              aria-invalid={Boolean(errors.mobileNumber)}
              maxLength={18}
            />
            {errors.mobileNumber ? (
              <span className="field-error">{errors.mobileNumber}</span>
            ) : (
              <span className="field-hint">10-digit Indian mobile number</span>
            )}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor={`classApplyingFor-${source}`}>
              Class Seeking Admission<span className="required-mark">*</span>
            </label>
            <select
              id={`classApplyingFor-${source}`}
              name="classApplyingFor"
              className={errors.classApplyingFor ? "form-select has-error" : "form-select"}
              value={classApplyingFor}
              onChange={(e) => setClassApplyingFor(e.target.value)}
              aria-invalid={Boolean(errors.classApplyingFor)}
            >
              <option value="">Select class / grade</option>
              {SCHOOL_INFO.admissionsClassOptions.map((cls) => (
                <option key={cls} value={cls}>
                  {cls}
                </option>
              ))}
            </select>
            {errors.classApplyingFor && (
              <span className="field-error">{errors.classApplyingFor}</span>
            )}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor={`academicYear-${source}`}>
              Academic Year<span className="required-mark">*</span>
            </label>
            <select
              id={`academicYear-${source}`}
              name="academicYear"
              className={errors.academicYear ? "form-select has-error" : "form-select"}
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
              aria-invalid={Boolean(errors.academicYear)}
            >
              {SCHOOL_INFO.academicYearOptions.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
            {errors.academicYear && (
              <span className="field-error">{errors.academicYear}</span>
            )}
          </div>

          <div className="form-field form-field-full">
            <label className="form-label" htmlFor={`message-${source}`}>
              Enquiry Message<span className="required-mark">*</span>
            </label>
            <textarea
              id={`message-${source}`}
              name="message"
              rows={4}
              placeholder="Share questions about admission availability, campus visit timing, transport routes, or Senior Secondary streams."
              className={errors.message ? "form-textarea has-error" : "form-textarea"}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              aria-invalid={Boolean(errors.message)}
              maxLength={1500}
            />
            {errors.message ? (
              <span className="field-error">{errors.message}</span>
            ) : (
              <span className="field-hint">{message.length}/1500 characters</span>
            )}
          </div>

          <div className="form-field form-field-full">
            <label className="consent-box">
              <input
                type="checkbox"
                checked={privacyConsent}
                onChange={(e) => setPrivacyConsent(e.target.checked)}
                aria-invalid={Boolean(errors.privacyConsent)}
              />
              <span>
                I consent to {SCHOOL_INFO.fullName} storing and using the submitted
                parent/guardian contact information solely to respond to this admission
                enquiry, as described in the{" "}
                <Link
                  to="/privacy"
                  style={{ color: "var(--color-navy)", textDecoration: "underline" }}
                >
                  Privacy &amp; Data Notice
                </Link>
                .<span className="required-mark">*</span>
              </span>
            </label>
            {errors.privacyConsent && (
              <span className="field-error">{errors.privacyConsent}</span>
            )}
          </div>

          <div className="form-field form-field-full">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting}
              style={{ width: "100%" }}
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={17} className="spin" />
                  Submitting Enquiry...
                </>
              ) : (
                <>
                  <Send size={16} />
                  Submit Admission Enquiry
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

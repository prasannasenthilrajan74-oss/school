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
import type { CreateEnquiryPayload } from "../types/enquiry.types";

type EnquiryField = keyof EnquiryValidationErrors;
type EnquiryValues = Omit<CreateEnquiryPayload, "source" | "captchaToken" | "appCheckToken" | "websiteHoneypot">;

interface EnquiryFormProps {
  source: EnquirySource;
  defaultClass?: string;
  heading?: string;
}

/** Collects and validates the family's admission enquiry before submission. */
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
  const [touchedFields, setTouchedFields] = useState<Set<EnquiryField>>(() => new Set());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<{
    type: "success" | "error";
    title: string;
    detail: string;
    enquiryCode?: string;
  } | null>(null);

  const validationValues: EnquiryValues = {
    guardianName,
    mobileNumber,
    classApplyingFor,
    academicYear,
    message,
    privacyConsent,
  };

  /** Validates one field while preserving errors already shown for other fields. */
  function validateField(field: EnquiryField, values: EnquiryValues = validationValues) {
    const messageForField = validateEnquiryForm(values)[field];
    setErrors((currentErrors) => {
      const nextErrors = { ...currentErrors };
      if (messageForField) nextErrors[field] = messageForField;
      else delete nextErrors[field];
      return nextErrors;
    });
  }

  /** Marks a field as visited and gives immediate feedback when it is left. */
  function handleFieldBlur(field: EnquiryField) {
    setTouchedFields((currentFields) => new Set(currentFields).add(field));
    validateField(field);
  }

  /** Validates locally, submits the enquiry, and reports the result accessibly. */
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitResult(null);

    const validationErrors = validateEnquiryForm(validationValues);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      const firstInvalidField = Object.keys(validationErrors)[0] as EnquiryField;
      event.currentTarget
        .querySelector<HTMLElement>(`[name="${firstInvalidField}"]`)
        ?.focus();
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
      <span className="meta-label">Start an enquiry</span>
      <h3 className="form-title">{heading}</h3>
      <p className="form-intro">
        Tell us the grade you are considering. Our admissions team will follow up during
        office hours.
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
              onChange={(e) => {
                const value = e.target.value;
                setGuardianName(value);
                if (touchedFields.has("guardianName")) {
                  validateField("guardianName", { ...validationValues, guardianName: value });
                }
              }}
              onBlur={() => handleFieldBlur("guardianName")}
              aria-invalid={Boolean(errors.guardianName)}
              aria-describedby={errors.guardianName ? `guardianName-error-${source}` : undefined}
              required
              maxLength={100}
            />
            {errors.guardianName && (
              <span id={`guardianName-error-${source}`} className="field-error" role="alert">{errors.guardianName}</span>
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
              onChange={(e) => {
                const value = e.target.value;
                setMobileNumber(value);
                if (touchedFields.has("mobileNumber")) {
                  validateField("mobileNumber", { ...validationValues, mobileNumber: value });
                }
              }}
              onBlur={() => handleFieldBlur("mobileNumber")}
              aria-invalid={Boolean(errors.mobileNumber)}
              aria-describedby={errors.mobileNumber ? `mobileNumber-error-${source}` : `mobileNumber-hint-${source}`}
              required
              maxLength={18}
            />
            {errors.mobileNumber ? (
              <span id={`mobileNumber-error-${source}`} className="field-error" role="alert">{errors.mobileNumber}</span>
            ) : (
              <span id={`mobileNumber-hint-${source}`} className="field-hint">10-digit Indian mobile number</span>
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
              onChange={(e) => {
                const value = e.target.value;
                setClassApplyingFor(value);
                if (touchedFields.has("classApplyingFor")) {
                  validateField("classApplyingFor", { ...validationValues, classApplyingFor: value });
                }
              }}
              onBlur={() => handleFieldBlur("classApplyingFor")}
              aria-invalid={Boolean(errors.classApplyingFor)}
              aria-describedby={errors.classApplyingFor ? `classApplyingFor-error-${source}` : undefined}
              required
            >
              <option value="">Select class / grade</option>
              {SCHOOL_INFO.admissionsClassOptions.map((cls) => (
                <option key={cls} value={cls}>
                  {cls}
                </option>
              ))}
            </select>
            {errors.classApplyingFor && (
              <span id={`classApplyingFor-error-${source}`} className="field-error" role="alert">{errors.classApplyingFor}</span>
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
              onChange={(e) => {
                const value = e.target.value;
                setAcademicYear(value);
                if (touchedFields.has("academicYear")) {
                  validateField("academicYear", { ...validationValues, academicYear: value });
                }
              }}
              onBlur={() => handleFieldBlur("academicYear")}
              aria-invalid={Boolean(errors.academicYear)}
              aria-describedby={errors.academicYear ? `academicYear-error-${source}` : undefined}
              required
            >
              {SCHOOL_INFO.academicYearOptions.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
            {errors.academicYear && (
              <span id={`academicYear-error-${source}`} className="field-error" role="alert">{errors.academicYear}</span>
            )}
          </div>

          <div className="form-field form-field-full">
            <label className="form-label" htmlFor={`message-${source}`}>
              Enquiry Message<span className="required-mark">*</span>
            </label>
            <textarea
              id={`message-${source}`}
              name="message"
              rows={3}
              placeholder="What would you like to know about admissions or campus visits?"
              className={errors.message ? "form-textarea has-error" : "form-textarea"}
              value={message}
              onChange={(e) => {
                const value = e.target.value;
                setMessage(value);
                if (touchedFields.has("message")) {
                  validateField("message", { ...validationValues, message: value });
                }
              }}
              onBlur={() => handleFieldBlur("message")}
              aria-invalid={Boolean(errors.message)}
              aria-describedby={errors.message ? `message-error-${source}` : `message-hint-${source}`}
              required
              maxLength={1500}
            />
            {errors.message ? (
              <span id={`message-error-${source}`} className="field-error" role="alert">{errors.message}</span>
            ) : (
              <span id={`message-hint-${source}`} className="field-hint">{message.length}/1500 characters</span>
            )}
          </div>

          <div className="form-field form-field-full">
            <label className="consent-box">
              <input
                type="checkbox"
                name="privacyConsent"
                checked={privacyConsent}
                onChange={(e) => {
                  const value = e.target.checked;
                  setPrivacyConsent(value);
                  if (touchedFields.has("privacyConsent")) {
                    validateField("privacyConsent", { ...validationValues, privacyConsent: value });
                  }
                }}
                onBlur={() => handleFieldBlur("privacyConsent")}
                aria-invalid={Boolean(errors.privacyConsent)}
                aria-describedby={errors.privacyConsent ? `privacyConsent-error-${source}` : undefined}
                required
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
              <span id={`privacyConsent-error-${source}`} className="field-error" role="alert">{errors.privacyConsent}</span>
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

import { SCHOOL_INFO } from "../../data/schoolInfo";

export function PrivacyPage() {
  return (
    <>
      <section className="page-banner">
        <div className="container">
          <h1>Privacy &amp; Enquiry Data Notice</h1>
          <p className="section-lead">
            How {SCHOOL_INFO.fullName} handles parent/guardian enquiry submissions and
            FAQ chat interactions.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ maxWidth: "820px", display: "grid", gap: "20px" }}>
          <article className="card">
            <h3>1. Admission Enquiry Information</h3>
            <p>
              When you submit an admission enquiry, we collect your name, mobile number,
              target class, academic year, enquiry message, and explicit consent timestamp
              solely to process your admission enquiry, schedule campus visits, and
              communicate with you regarding admissions.
            </p>
          </article>

          <article className="card">
            <h3>2. Restricted Access &amp; Audit Integrity</h3>
            <p>
              Enquiry records are stored in protected school systems accessible only to
              authorized school staff and administrators. Follow-up updates and call
              remarks are logged with staff attribution and server timestamps.
            </p>
          </article>

          <article className="card">
            <h3>3. FAQ Assistant Chat History</h3>
            <p>
              The website&apos;s FAQ assistant answers only from pre-approved school
              information. Conversation messages during a visit are kept temporarily in
              your browser&apos;s <code>sessionStorage</code> for the active tab session
              and are cleared when your browser session ends. Chat transcripts are not
              saved to the school database.
            </p>
          </article>

          <article className="card">
            <h3>4. Retention &amp; Removal Requests</h3>
            <p>
              Enquiry records are retained by the admissions office until reviewed or
              removed by a school administrator. Parents may contact{" "}
              <a
                href={`mailto:${SCHOOL_INFO.contact.email}`}
                style={{ color: "var(--color-navy)", textDecoration: "underline" }}
              >
                {SCHOOL_INFO.contact.email}
              </a>{" "}
              to request updates or deletion of submitted enquiry contact records.
            </p>
          </article>
        </div>
      </section>
    </>
  );
}

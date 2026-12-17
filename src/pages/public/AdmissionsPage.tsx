import { Link } from "react-router-dom";
import { AlertCircle, ArrowRight } from "lucide-react";
import { SCHOOL_INFO } from "../../data/schoolInfo";

export function AdmissionsPage() {
  return (
    <>
      <section className="page-banner">
        <div className="container">
          <h1>Admissions</h1>
          <p className="section-lead">
            Enquiries are welcomed for Nursery through Senior Secondary subject to CBSE
            eligibility, age criteria, and grade-level availability.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container grid-3">
          <article className="card card-interactive">
            <span className="meta-label">01 · Online Intake</span>
            <h3>Submit Admission Enquiry</h3>
            <p>
              Provide guardian contact details, target grade, and academic year. Every
              submitted enquiry receives a tracked reference ID.
            </p>
          </article>
          <article className="card card-interactive">
            <span className="meta-label">02 · Campus Interaction</span>
            <h3>Office Review &amp; Visit</h3>
            <p>
              Campus tours operate Monday to Friday, 9:00 AM – 12:00 PM. Our team confirms
              seat availability and age prerequisites.
            </p>
          </article>
          <article className="card card-interactive">
            <span className="meta-label">03 · Enrollment</span>
            <h3>Document Verification</h3>
            <p>
              Submit verified birth proof, residence proof, photographs, and applicable
              Transfer Certificate at the school office.
            </p>
          </article>
        </div>
      </section>

      <section className="section section-surface">
        <div className="container grid-2" style={{ alignItems: "start" }}>
          <div className="card card-muted">
            <h3>Standard Documents Checklist</h3>
            <p style={{ marginBottom: "10px" }}>
              Specific checklists are confirmed by grade during office processing:
            </p>
            <ul className="clean-list">
              {SCHOOL_INFO.admissionDocumentsChecklist.map((doc) => (
                <li key={doc}>{doc}</li>
              ))}
            </ul>
          </div>

          <div className="card">
            <h3>Published Fee Reference</h3>
            <p style={{ marginBottom: "14px" }}>
              Historical figures from published school disclosures. Confirm current
              academic-year schedules directly with the admissions office.
            </p>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Wing</th>
                    <th>Admission Fee</th>
                    <th>Tuition Fee</th>
                  </tr>
                </thead>
                <tbody>
                  {SCHOOL_INFO.archivedFeeReference.map((row) => (
                    <tr key={row.stage}>
                      <td><strong>{row.stage}</strong></td>
                      <td className="mono-tabular">{row.admissionFee}</td>
                      <td className="mono-tabular">{row.tuitionFee}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="alert alert-warning" style={{ marginTop: "16px" }}>
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: "2px" }} />
              <div>
                Secondary/Senior Secondary fee breakdowns and transport zone fees are
                issued by official school circular.
              </div>
            </div>
          </div>
        </div>

        <div className="container" style={{ marginTop: "32px" }}>
          <Link className="btn btn-primary" to="/contact#enquiry-form">
            Proceed to Admission Enquiry Form
            <ArrowRight size={15} />
          </Link>
        </div>
      </section>
    </>
  );
}

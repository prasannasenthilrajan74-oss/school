import { AlertCircle } from "lucide-react";
import { SCHOOL_INFO } from "../../data/schoolInfo";

export function MandatoryDisclosurePage() {
  return (
    <>
      <section className="page-banner">
        <div className="container">
          <h1>CBSE Mandatory Public Disclosure</h1>
          <p className="section-lead">
            Verified statutory general information and faculty profile for{" "}
            {SCHOOL_INFO.fullName} (CBSE Circular No. 09/2021).
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ display: "grid", gap: "28px" }}>
          <div>
            <h2 className="section-heading" style={{ fontSize: "26px" }}>
              A. General Information
            </h2>
            <div className="table-wrap">
              <table className="data-table data-table-kv">
                <tbody>
                  <tr>
                    <th className="table-col-label">Name of the School</th>
                    <td>{SCHOOL_INFO.fullName}</td>
                  </tr>
                  <tr>
                    <th>CBSE Affiliation Number</th>
                    <td>{SCHOOL_INFO.affiliationNumber}</td>
                  </tr>
                  <tr>
                    <th>School Code</th>
                    <td>{SCHOOL_INFO.schoolCode}</td>
                  </tr>
                  <tr>
                    <th>Managing Trust</th>
                    <td>{SCHOOL_INFO.trustName}</td>
                  </tr>
                  <tr>
                    <th>Complete Address with Pin Code</th>
                    <td>{SCHOOL_INFO.address.full}</td>
                  </tr>
                  <tr>
                    <th>Principal Name &amp; Qualifications</th>
                    <td>
                      {SCHOOL_INFO.leadership[2].name} (
                      {SCHOOL_INFO.leadership[2].qualifications})
                    </td>
                  </tr>
                  <tr>
                    <th>School Email ID</th>
                    <td>{SCHOOL_INFO.contact.email}</td>
                  </tr>
                  <tr>
                    <th>Contact Details</th>
                    <td>{SCHOOL_INFO.contact.phones.join(" / ")}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h2 className="section-heading" style={{ fontSize: "26px" }}>
              B. Teaching Staff Summary (CBSE Record)
            </h2>
            <div className="table-wrap">
              <table className="data-table data-table-kv">
                <tbody>
                  <tr>
                    <th className="table-col-label">Principal</th>
                    <td>{SCHOOL_INFO.leadership[2].name}</td>
                  </tr>
                  <tr>
                    <th>Total No. of Teachers</th>
                    <td>
                      {SCHOOL_INFO.facultyProfile.totalTeachers} (PGT:{" "}
                      {SCHOOL_INFO.facultyProfile.pgt} · TGT:{" "}
                      {SCHOOL_INFO.facultyProfile.tgt} · PRT:{" "}
                      {SCHOOL_INFO.facultyProfile.prt})
                    </td>
                  </tr>
                  <tr>
                    <th>Special Educator</th>
                    <td>{SCHOOL_INFO.facultyProfile.specialEducator}</td>
                  </tr>
                  <tr>
                    <th>Wellness / Counselor Teacher</th>
                    <td>{SCHOOL_INFO.facultyProfile.wellnessCounselor}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="alert alert-warning">
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: "2px" }} />
            <div>
              <strong>Statutory PDF Appendices Pending School Supply:</strong> Official
              scanned PDFs (Affiliation Letter, Trust Registration, State NOC, RTE
              Recognition, Building &amp; Fire Safety Licenses, Fee Structure, Academic
              Calendar, SMC, and PTA Lists) must be placed in <code>public/documents/</code>{" "}
              and verified by school administration before publication.
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

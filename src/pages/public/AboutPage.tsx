import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { SCHOOL_INFO } from "../../data/schoolInfo";
import { SCHOOL_MEDIA } from "../../data/media";
import { PlaceholderMedia } from "../../components/ui/PlaceholderMedia";

export function AboutPage() {
  return (
    <>
      <section className="page-banner">
        <div className="container">
          <h1>About Thiruvalluvar Vidhyashram</h1>
          <p className="section-lead">
            A co-educational CBSE senior secondary school in Perungudi, OMR, Chennai,
            managed by the {SCHOOL_INFO.trustName} under Affiliation No.{" "}
            {SCHOOL_INFO.affiliationNumber}.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container grid-2" style={{ alignItems: "center" }}>
          <div>
            <blockquote className="quote-block">
              &ldquo;{SCHOOL_INFO.vision}&rdquo;
            </blockquote>
            <p style={{ color: "var(--color-ink-muted)", marginBottom: "20px" }}>
              Guided by our motto <em>{SCHOOL_INFO.motto}</em>, the school integrates
              structured CBSE academics from Nursery through Class XII with laboratories,
              sports, and dedicated student counseling.
            </p>
            <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
              <Link className="btn btn-primary btn-sm" to="/mandatory-disclosure">
                CBSE Mandatory Disclosure
              </Link>
              <Link className="text-link-arrow" to="/contact#enquiry-form">
                Admissions Enquiry
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
          <PlaceholderMedia asset={SCHOOL_MEDIA.vrLibraryHall} ratio="16x10" />
        </div>
      </section>

      <section className="section section-surface">
        <div className="container">
          <h2 className="section-heading">Our Four Commitments</h2>
          <div className="mission-grid" style={{ marginTop: "24px", borderTop: "none", paddingTop: 0 }}>
            {SCHOOL_INFO.missionPillars.map((pillar, idx) => (
              <article key={pillar.title} className="mission-item">
                <span className="mission-num">0{idx + 1}</span>
                <h3>{pillar.title}</h3>
                <p>{pillar.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container grid-2">
          <div className="card">
            <h3>Trust &amp; School Leadership</h3>
            <div className="ruled-list" style={{ marginTop: "16px" }}>
              {SCHOOL_INFO.leadership.map((leader) => (
                <div key={leader.role} className="ruled-row">
                  <span className="ruled-key">{leader.role}</span>
                  <div>
                    <span className="ruled-val">{leader.name}</span>
                    {leader.qualifications && (
                      <div style={{ fontSize: "13px", color: "var(--color-ink-muted)" }}>
                        {leader.qualifications}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h3>Teaching &amp; Support Staff</h3>
            <p style={{ marginBottom: "14px" }}>
              Faculty composition per CBSE Mandatory Public Disclosure records:
            </p>
            <div className="table-wrap">
              <table className="data-table">
                <tbody>
                  <tr>
                    <th>Total Teachers</th>
                    <td className="mono-tabular">{SCHOOL_INFO.facultyProfile.totalTeachers}</td>
                  </tr>
                  <tr>
                    <th>Post Graduate Teachers (PGT)</th>
                    <td className="mono-tabular">{SCHOOL_INFO.facultyProfile.pgt}</td>
                  </tr>
                  <tr>
                    <th>Trained Graduate Teachers (TGT)</th>
                    <td className="mono-tabular">{SCHOOL_INFO.facultyProfile.tgt}</td>
                  </tr>
                  <tr>
                    <th>Primary Teachers (PRT)</th>
                    <td className="mono-tabular">{SCHOOL_INFO.facultyProfile.prt}</td>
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
        </div>
      </section>

      <section className="section section-muted">
        <div className="container">
          <h2 className="section-heading" style={{ fontSize: "28px" }}>
            Campus Standards &amp; Conduct
          </h2>
          <ul className="clean-list">
            {SCHOOL_INFO.campusRulesSummary.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

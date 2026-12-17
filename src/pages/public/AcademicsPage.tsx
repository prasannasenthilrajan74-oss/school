import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { SCHOOL_INFO } from "../../data/schoolInfo";
import { SCHOOL_MEDIA } from "../../data/media";
import { PlaceholderMedia } from "../../components/ui/PlaceholderMedia";

export function AcademicsPage() {
  return (
    <>
      <section className="page-banner">
        <div className="container">
          <h1>Academics &amp; Senior Secondary Streams</h1>
          <p className="section-lead">
            Following the {SCHOOL_INFO.board} framework from Nursery to Class XII, uniting
            literacy, numeracy, and hands-on STEM laboratories.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container grid-2" style={{ alignItems: "center" }}>
          <PlaceholderMedia asset={SCHOOL_MEDIA.physicsLabBalance} ratio="3x4" />
          <div>
            <h2 className="section-heading">Classroom Instruction &amp; Practical Labs</h2>
            <p style={{ color: "var(--color-ink-muted)", marginBottom: "18px" }}>
              Instruction pairs NCERT/CBSE syllabi with smart boards, digital e-books,
              Virtual Reality concept sessions, and dedicated Physics, Chemistry, Biology,
              Mathematics, Computer Science, Language, and Robotics laboratories.
            </p>
            <div className="ruled-list">
              <div className="ruled-row">
                <span className="ruled-key">Science Stream</span>
                <span>Physics, Chemistry, Mathematics / Biology, Computer Science</span>
              </div>
              <div className="ruled-row">
                <span className="ruled-key">Commerce Stream</span>
                <span>Accountancy, Business Studies / Commerce, Economics, Computer Science</span>
              </div>
              <div className="ruled-row">
                <span className="ruled-key">Student Care</span>
                <span>
                  Special Educator ({SCHOOL_INFO.facultyProfile.specialEducator}) &amp;
                  Counselor ({SCHOOL_INFO.facultyProfile.wellnessCounselor})
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-surface">
        <div className="container">
          <h2 className="section-heading">Academic Wings</h2>
          <div className="ruled-list" style={{ marginTop: "20px" }}>
            {SCHOOL_INFO.academicStages.map((stage) => (
              <article key={stage.id} className="ruled-row" style={{ padding: "22px 0" }}>
                <div>
                  <span className="meta-label">{stage.gradeRange}</span>
                  <strong style={{ fontFamily: "var(--font-serif)", fontSize: "20px", color: "var(--color-navy)" }}>
                    {stage.title}
                  </strong>
                </div>
                <div>
                  <p style={{ margin: "0 0 8px", color: "var(--color-ink-muted)" }}>
                    {stage.summary}
                  </p>
                  <ul className="clean-list" style={{ marginTop: 0 }}>
                    {stage.highlights.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>

          <div style={{ marginTop: "28px" }}>
            <Link className="text-link-arrow" to="/contact#enquiry-form">
              Confirm current-year subject electives &amp; bell timings with office
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

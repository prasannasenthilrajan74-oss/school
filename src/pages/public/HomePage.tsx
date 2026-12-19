import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, X } from "lucide-react";
import { SCHOOL_INFO } from "../../data/schoolInfo";
import { SCHOOL_MEDIA } from "../../data/media";
import { PlaceholderMedia } from "../../components/ui/PlaceholderMedia";
import { EnquiryForm } from "../../features/enquiries/components/EnquiryForm";
import { useReveal } from "../../hooks/useReveal";

let hasShownEnrollPrompt = false;

/** Presents the enrollment promotion once after the home page has settled. */
export function HomePage() {
  const [selectedStageIndex, setSelectedStageIndex] = useState(0);
  const [isEnrollPromptOpen, setIsEnrollPromptOpen] = useState(false);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const activeStage = SCHOOL_INFO.academicStages[selectedStageIndex];

  const visionReveal = useReveal();
  const wingsReveal = useReveal();
  const facilitiesReveal = useReveal();
  const enquiryReveal = useReveal();

  useEffect(() => {
    if (hasShownEnrollPrompt) return;

    const promptTimer = window.setTimeout(() => {
      hasShownEnrollPrompt = true;
      setIsEnrollPromptOpen(true);
    }, 6500);

    return () => window.clearTimeout(promptTimer);
  }, []);

  useEffect(() => {
    if (!isEnrollPromptOpen) return;

    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleDialogKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsEnrollPromptOpen(false);
        return;
      }

      if (event.key !== "Tab" || !dialogRef.current) return;
      const controls = dialogRef.current.querySelectorAll<HTMLElement>(
        "a[href], button:not(:disabled)"
      );
      const firstControl = controls.item(0);
      const lastControl = controls.item(controls.length - 1);

      if (event.shiftKey && document.activeElement === firstControl) {
        event.preventDefault();
        lastControl?.focus();
      } else if (!event.shiftKey && document.activeElement === lastControl) {
        event.preventDefault();
        firstControl?.focus();
      }
    };

    document.addEventListener("keydown", handleDialogKeyDown);
    return () => {
      document.removeEventListener("keydown", handleDialogKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, [isEnrollPromptOpen]);

  const stageAsset =
    activeStage.id === "kindergarten"
      ? SCHOOL_MEDIA.kindergartenLearning
      : activeStage.id === "primary"
        ? SCHOOL_MEDIA.studentsCampusTurf
        : activeStage.id === "middle"
          ? SCHOOL_MEDIA.vrLibraryHall
          : activeStage.id === "secondary"
            ? SCHOOL_MEDIA.physicsLabBalance
            : SCHOOL_MEDIA.scienceLabPractical;

  return (
    <>
      {isEnrollPromptOpen && (
        <div
          className="enroll-prompt-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setIsEnrollPromptOpen(false);
          }}
        >
          <div
            ref={dialogRef}
            className="enroll-prompt"
            role="dialog"
            aria-modal="true"
            aria-labelledby="enroll-prompt-title"
          >
            <img
              className="enroll-prompt-photo"
              src={SCHOOL_MEDIA.vibgyorAnnualDay.src}
              alt={SCHOOL_MEDIA.vibgyorAnnualDay.alt}
              loading="lazy"
            />
            <div className="enroll-prompt-copy">
              <button
                ref={closeButtonRef}
                type="button"
                className="enroll-prompt-close"
                aria-label="Close enrollment offer"
                onClick={() => setIsEnrollPromptOpen(false)}
              >
                <X size={20} />
              </button>
              <span className="meta-label">Admissions are open</span>
              <h2 id="enroll-prompt-title">A bright start for your child.</h2>
              <p>
                Explore admissions for {SCHOOL_INFO.academicYearOptions.join(" and ")}.
                Our team is ready to help you find the right class and plan a campus visit.
              </p>
              <div className="enroll-prompt-actions">
                <Link
                  className="btn btn-primary"
                  to="/contact#enquiry-form"
                  onClick={() => setIsEnrollPromptOpen(false)}
                >
                  Enroll Now <ArrowRight size={16} />
                </Link>
                <Link
                  className="enroll-prompt-secondary"
                  to="/admissions"
                  onClick={() => setIsEnrollPromptOpen(false)}
                >
                  Explore admissions
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* 1. Full-Bleed Photographic Hero with Editorial Diptych */}
      <section className="hero-backdrop">
        <div className="container hero-split">
          <div>
            <h1 className="hero-title hero-animate-1">
              Preparing confident, principled learners from Nursery to Class XII.
            </h1>
            <p className="hero-copy hero-animate-2">
              {SCHOOL_INFO.fullName} is a co-educational CBSE institution in Perungudi,
              OMR, Chennai, managed by the {SCHOOL_INFO.trustName} under the motto{" "}
              <em>{SCHOOL_INFO.motto}</em>.
            </p>
            <div className="hero-cta-row hero-animate-3">
              <a className="btn btn-gold" href="#home-enquiry">
                Submit Admission Enquiry
                <ArrowRight size={15} />
              </a>
              <Link className="hero-link-light" to="/academics">
                Explore CBSE Wings
                <ArrowRight size={14} />
              </Link>
            </div>
            <div className="hero-footnote hero-animate-3">
              <span className="mono-tabular">
                CBSE Affiliation {SCHOOL_INFO.affiliationNumber} · Code{" "}
                {SCHOOL_INFO.schoolCode}
              </span>
              <span>Perungudi–Thoraipakkam, Chennai – 600096</span>
            </div>
          </div>

          <div className="hero-diptych hero-animate-media">
            <div className="hero-photo-mat">
              <img
                src={SCHOOL_MEDIA.chessTournament.src}
                alt={SCHOOL_MEDIA.chessTournament.alt}
                style={{ objectPosition: "center 15%", minHeight: "340px" }}
              />
            </div>
            <div className="hero-photo-mat">
              <img
                src={SCHOOL_MEDIA.scienceLabPractical.src}
                alt={SCHOOL_MEDIA.scienceLabPractical.alt}
                style={{ objectPosition: "center 15%", minHeight: "340px" }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Baseline Institutional Ledger */}
      <section className="ledger-band" aria-label="Verified school overview">
        <div className="container ledger-grid">
          <div className="ledger-item">
            <div className="ledger-value">Nursery – Class XII</div>
            <div className="ledger-label">Kindergarten through Senior Secondary</div>
          </div>
          <div className="ledger-item">
            <div className="ledger-value mono-tabular">1931787 / 57418</div>
            <div className="ledger-label">CBSE Affiliation &amp; School Code</div>
          </div>
          <div className="ledger-item">
            <div className="ledger-value">{SCHOOL_INFO.facultyProfile.totalTeachers} Educators</div>
            <div className="ledger-label">
              {SCHOOL_INFO.facultyProfile.pgt} PGT · {SCHOOL_INFO.facultyProfile.tgt} TGT ·
              Special Educator &amp; Counselor
            </div>
          </div>
          <div className="ledger-item">
            <div className="ledger-value">Mon–Sat, 8:30 AM – 6 PM</div>
            <div className="ledger-label">Tours Mon–Fri, 9:00 AM – 12:00 PM</div>
          </div>
        </div>
      </section>

      {/* 3. Vision, Leadership & Commitments (Drafting-Grid Paper Background) */}
      <section className="section section-paper">
        <div
          ref={visionReveal.ref}
          data-visible={visionReveal.visible}
          className="container reveal-block"
        >
          <div className="section-header-row">
            <h2 className="section-heading">Vision &amp; Stewardship</h2>
            <Link className="text-link-arrow" to="/about">
              Full school profile &amp; disclosure
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="grid-2" style={{ alignItems: "start" }}>
            <blockquote className="quote-block">
              &ldquo;{SCHOOL_INFO.vision}&rdquo;
            </blockquote>

            <div className="ruled-list">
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

          <div className="mission-grid">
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

      {/* 4. Interactive Academic Wings Explorer */}
      <section className="section section-surface">
        <div
          ref={wingsReveal.ref}
          data-visible={wingsReveal.visible}
          className="container reveal-block"
        >
          <div className="section-header-row">
            <div>
              <h2 className="section-heading">Academic Wings</h2>
              <p className="section-lead">
                Structured CBSE progression from early foundational literacy to Class XII
                Science and Commerce board pathways.
              </p>
            </div>
            <Link className="text-link-arrow" to="/academics">
              Curriculum &amp; streams
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="wing-tab-bar" role="tablist" aria-label="Academic wings">
            {SCHOOL_INFO.academicStages.map((stage, idx) => (
              <button
                key={stage.id}
                type="button"
                role="tab"
                aria-selected={selectedStageIndex === idx}
                className={
                  selectedStageIndex === idx ? "wing-tab is-selected" : "wing-tab"
                }
                onClick={() => setSelectedStageIndex(idx)}
              >
                {stage.title}
              </button>
            ))}
          </div>

          <div key={activeStage.id} className="wing-panel wing-panel-animated" role="tabpanel">
            <div>
              <span className="meta-label">{activeStage.gradeRange}</span>
              <h3
                style={{
                  fontFamily: "var(--font-serif)",
                  color: "var(--color-navy)",
                  fontSize: "28px",
                  fontWeight: 500,
                  margin: "0 0 12px",
                }}
              >
                {activeStage.title}
              </h3>
              <p style={{ color: "var(--color-ink-muted)", marginBottom: "16px" }}>
                {activeStage.summary}
              </p>
              <ul className="clean-list">
                {activeStage.highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <div style={{ marginTop: "22px" }}>
                <Link className="btn btn-outline btn-sm" to="/contact#enquiry-form">
                  Enquire for {activeStage.title}
                </Link>
              </div>
            </div>

            <PlaceholderMedia
              asset={stageAsset}
              ratio={stageAsset.orientation === "portrait" ? "3x4" : "4x3"}
            />
          </div>
        </div>
      </section>

      {/* 5. Photographic Campus & Facilities Band */}
      <section className="section section-navy-photo">
        <div
          ref={facilitiesReveal.ref}
          data-visible={facilitiesReveal.visible}
          className="container reveal-block"
        >
          <div className="section-header-row">
            <div>
              <h2 className="section-heading">Campus Facilities &amp; Athletics</h2>
              <p className="section-lead">
                Hands-on science and robotics laboratories, virtual reality immersion,
                centrally air-conditioned reading library, synthetic football turf, and
                GPS-tracked transport.
              </p>
            </div>
            <div style={{ display: "flex", gap: "18px", flexWrap: "wrap" }}>
              <Link
                to="/facilities"
                style={{ color: "#e6c993", fontWeight: 600, fontSize: "14px" }}
              >
                Explore Facilities →
              </Link>
              <Link
                to="/gallery"
                style={{ color: "#ffffff", fontWeight: 600, fontSize: "14px" }}
              >
                View Gallery →
              </Link>
            </div>
          </div>

          <div className="grid-3">
            <PlaceholderMedia asset={SCHOOL_MEDIA.footballTurfHuddle} ratio="4x3" />
            <PlaceholderMedia asset={SCHOOL_MEDIA.vrLibraryHall} ratio="4x3" />
            <PlaceholderMedia asset={SCHOOL_MEDIA.vibgyorAnnualDay} ratio="4x3" />
          </div>
        </div>
      </section>

      {/* 6. Admissions Enquiry Intake */}
      <section className="section section-surface enquiry-section" id="home-enquiry">
        <div
          ref={enquiryReveal.ref}
          data-visible={enquiryReveal.visible}
          className="container enquiry-layout reveal-block"
        >
          <div className="enquiry-intro">
            <span className="meta-label">Admissions · Campus visits</span>
            <h2 className="section-heading">Admissions &amp; Campus Visits</h2>
            <p className="section-lead enquiry-lead">
              Submit an online enquiry for {SCHOOL_INFO.academicYearOptions.join(" or ")}{" "}
              admissions. Every submission receives a unique reference code for follow-up.
            </p>

            <div className="ruled-list enquiry-facts">
              <div className="ruled-row enquiry-fact">
                <span className="ruled-key">Visit us</span>
                <span className="enquiry-fact-value">
                  {SCHOOL_INFO.address.full}
                </span>
              </div>
              <div className="ruled-row enquiry-fact">
                <span className="ruled-key">Call us</span>
                <span className="enquiry-phone-list">
                  {SCHOOL_INFO.contact.phones.map((phone) => (
                    <a key={phone} href={"tel:" + phone.replace(/ /g, "")}>{phone}</a>
                  ))}
                </span>
              </div>
              <div className="ruled-row enquiry-fact">
                <span className="ruled-key">Office</span>
                <span className="enquiry-fact-value">{SCHOOL_INFO.contact.officeHours}</span>
              </div>
              <div className="ruled-row enquiry-fact">
                <span className="ruled-key">Campus tours</span>
                <span className="enquiry-fact-value">{SCHOOL_INFO.contact.campusTourHours}</span>
              </div>
            </div>

            <div className="enquiry-resource-links">
              <Link className="text-link-arrow" to="/admissions">
                Documents &amp; fee reference
                <ArrowRight size={14} />
              </Link>
              <Link className="text-link-arrow" to="/mandatory-disclosure">
                CBSE Mandatory Disclosure
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          <EnquiryForm source="HOMEPAGE_SECTION" />
        </div>
      </section>
    </>
  );
}

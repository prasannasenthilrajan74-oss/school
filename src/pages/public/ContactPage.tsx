import { useSearchParams } from "react-router-dom";
import { Clock, ExternalLink, Mail, MapPin, Phone } from "lucide-react";
import { SCHOOL_INFO } from "../../data/schoolInfo";
import { EnquiryForm } from "../../features/enquiries/components/EnquiryForm";
import { CampusMapPlaceholder } from "../../components/ui/CampusMapPlaceholder";

export function ContactPage() {
  const [searchParams] = useSearchParams();
  const classParam = searchParams.get("class") || "";

  return (
    <>
      <section className="page-banner">
        <div className="container">
          <h1>Contact &amp; Admissions Desk</h1>
          <p className="section-lead">
            Connect by phone or email, or submit an online admission enquiry below for
            grade availability and campus tour scheduling.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container enquiry-layout">
          <div style={{ display: "grid", gap: "18px" }}>
            <div className="card">
              <h2
                style={{
                  fontFamily: "var(--font-serif)",
                  fontSize: "24px",
                  color: "var(--color-navy)",
                  margin: "0 0 16px",
                }}
              >
                Campus Address &amp; Office Hours
              </h2>

              <div style={{ display: "grid", gap: "14px", fontSize: "14.5px" }}>
                <div style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}>
                  <MapPin size={18} color="var(--color-accent)" style={{ flexShrink: 0, marginTop: "3px" }} />
                  <div>
                    <strong style={{ display: "block", color: "var(--color-navy)" }}>
                      Campus Address
                    </strong>
                    <span style={{ color: "var(--color-ink-muted)" }}>
                      {SCHOOL_INFO.address.full}
                    </span>
                  </div>
                </div>

                <div style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}>
                  <Phone size={18} color="var(--color-accent)" style={{ flexShrink: 0, marginTop: "3px" }} />
                  <div>
                    <strong style={{ display: "block", color: "var(--color-navy)" }}>
                      Admissions &amp; Office Telephone
                    </strong>
                    <div className="mono-tabular" style={{ color: "var(--color-ink-muted)" }}>
                      {SCHOOL_INFO.contact.phones.join(" / ")}
                    </div>
                  </div>
                </div>

                <div style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}>
                  <Mail size={18} color="var(--color-accent)" style={{ flexShrink: 0, marginTop: "3px" }} />
                  <div>
                    <strong style={{ display: "block", color: "var(--color-navy)" }}>
                      Official Email
                    </strong>
                    <a
                      href={`mailto:${SCHOOL_INFO.contact.email}`}
                      style={{ color: "var(--color-navy)", textDecoration: "underline" }}
                    >
                      {SCHOOL_INFO.contact.email}
                    </a>
                  </div>
                </div>

                <div style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}>
                  <Clock size={18} color="var(--color-accent)" style={{ flexShrink: 0, marginTop: "3px" }} />
                  <div>
                    <strong style={{ display: "block", color: "var(--color-navy)" }}>
                      Hours of Operation
                    </strong>
                    <div style={{ color: "var(--color-ink-muted)" }}>
                      Office: {SCHOOL_INFO.contact.officeHours}
                      <br />
                      Campus Tours: {SCHOOL_INFO.contact.campusTourHours}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="card card-muted">
              <h3 style={{ fontSize: "18px", marginBottom: "8px" }}>
                Landmark &amp; Official Media
              </h3>
              <p style={{ marginBottom: "12px" }}>
                Situated near the World Trade Centre along the Perungudi–Thoraipakkam
                stretch of Old Mahabalipuram Road (OMR), Chennai.
              </p>
              <a
                className="btn btn-outline btn-sm"
                href={SCHOOL_INFO.contact.youtubeUrl}
                target="_blank"
                rel="noreferrer"
              >
                <ExternalLink size={15} />
                Official YouTube Channel
              </a>
            </div>
          </div>

          <EnquiryForm source="CONTACT_PAGE" defaultClass={classParam} />
        </div>

        <div className="container" style={{ marginTop: "40px" }}>
          <CampusMapPlaceholder />
        </div>
      </section>
    </>
  );
}

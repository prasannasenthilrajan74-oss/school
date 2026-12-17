import { Link } from "react-router-dom";
import { ExternalLink, Mail, MapPin, Phone } from "lucide-react";
import { SCHOOL_INFO } from "../../data/schoolInfo";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <p className="footer-heading">{SCHOOL_INFO.fullName}</p>
            <p style={{ fontSize: "14px", lineHeight: 1.7, margin: "0 0 12px" }}>
              Managed by {SCHOOL_INFO.trustName}. Affiliated to the{" "}
              {SCHOOL_INFO.board} up to Senior Secondary level (Affiliation No.{" "}
              {SCHOOL_INFO.affiliationNumber}, School Code {SCHOOL_INFO.schoolCode}).
            </p>
            <p style={{ fontSize: "13px", color: "#a9bac9", margin: 0 }}>
              Office Hours: {SCHOOL_INFO.contact.officeHours}
            </p>
          </div>

          <div>
            <p className="footer-heading">Explore</p>
            <ul className="footer-links">
              <li><Link to="/about">About the School</Link></li>
              <li><Link to="/academics">Academics &amp; Streams</Link></li>
              <li><Link to="/admissions">Admissions &amp; Fees</Link></li>
              <li><Link to="/facilities">Campus Facilities</Link></li>
              <li><Link to="/events">Events &amp; Activities</Link></li>
              <li><Link to="/gallery">Campus Gallery</Link></li>
            </ul>
          </div>

          <div>
            <p className="footer-heading">Admissions &amp; Governance</p>
            <ul className="footer-links">
              <li><Link to="/contact#enquiry-form">Online Admission Enquiry</Link></li>
              <li><Link to="/mandatory-disclosure">CBSE Mandatory Disclosure</Link></li>
              <li><Link to="/privacy">Privacy &amp; Data Notice</Link></li>
              <li><Link to="/login">Staff &amp; Admin Portal</Link></li>
            </ul>
          </div>

          <div>
            <p className="footer-heading">Campus Contact</p>
            <ul className="footer-links" style={{ fontSize: "13.5px" }}>
              <li style={{ display: "flex", gap: "8px", alignItems: "flex-start" }}>
                <MapPin size={16} style={{ flexShrink: 0, marginTop: "3px" }} aria-hidden="true" />
                <span>{SCHOOL_INFO.address.full}</span>
              </li>
              <li style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                <Phone size={15} style={{ flexShrink: 0 }} aria-hidden="true" />
                <a href={SCHOOL_INFO.contact.primaryPhoneHref}>
                  {SCHOOL_INFO.contact.phones.join(" / ")}
                </a>
              </li>
              <li style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                <Mail size={15} style={{ flexShrink: 0 }} aria-hidden="true" />
                <a href={`mailto:${SCHOOL_INFO.contact.email}`}>
                  {SCHOOL_INFO.contact.email}
                </a>
              </li>
              <li style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                <ExternalLink size={15} style={{ flexShrink: 0 }} aria-hidden="true" />
                <a
                  href={SCHOOL_INFO.contact.youtubeUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Official YouTube Channel
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} {SCHOOL_INFO.fullName}. All rights reserved.
          </span>
          <span>
            Principal: {SCHOOL_INFO.leadership[2].name} ·{" "}
            {SCHOOL_INFO.leadership[2].qualifications}
          </span>
        </div>
      </div>
    </footer>
  );
}

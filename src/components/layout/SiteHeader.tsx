import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { SCHOOL_INFO } from "../../data/schoolInfo";

const NAV_ITEMS = [
  { label: "About", to: "/about" },
  { label: "Academics", to: "/academics" },
  { label: "Admissions", to: "/admissions" },
  { label: "Facilities", to: "/facilities" },
  { label: "Events", to: "/events" },
  { label: "Gallery", to: "/gallery" },
  { label: "Contact", to: "/contact" },
];

export function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  return (
    <header className={scrolled ? "site-header is-scrolled" : "site-header"}>
      <div className="container site-header-inner">
        <Link className="brand-lockup" to="/">
          <img
            className="brand-crest"
            src="/images/school/school-crest-logo.jpg"
            alt="Thiruvalluvar Vidhyashram crest"
            width={44}
            height={44}
          />
          <span className="brand-text">
            <span className="brand-title">{SCHOOL_INFO.name}</span>
            <span className="brand-subtitle">Perungudi, OMR · CBSE</span>
          </span>
        </Link>

        <nav className="desktop-nav" aria-label="Main navigation">
          <ul className="nav-links">
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  className={({ isActive }) =>
                    isActive ? "nav-link is-active" : "nav-link"
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
          <div className="nav-actions">
            <Link className="portal-link" to="/login">
              Portal
            </Link>
            <Link className="btn btn-primary btn-sm" to="/contact#enquiry-form">
              Enquire
            </Link>
          </div>
        </nav>

        <button
          type="button"
          className="mobile-menu-toggle"
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation-drawer"
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          <span>Menu</span>
        </button>
      </div>

      <div
        id="mobile-navigation-drawer"
        className={mobileOpen ? "mobile-drawer is-open" : "mobile-drawer"}
      >
        <div className="container">
          <nav aria-label="Mobile navigation">
            <ul className="mobile-nav-list">
              <li>
                <NavLink to="/" end className={({ isActive }) => (isActive ? "is-active" : undefined)}>
                  Home
                </NavLink>
              </li>
              {NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    className={({ isActive }) => (isActive ? "is-active" : undefined)}
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
              <li>
                <NavLink to="/login" className={({ isActive }) => (isActive ? "is-active" : undefined)}>
                  Staff &amp; Admin Portal
                </NavLink>
              </li>
            </ul>
            <Link className="btn btn-primary" style={{ width: "100%" }} to="/contact#enquiry-form">
              Submit Admission Enquiry
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}

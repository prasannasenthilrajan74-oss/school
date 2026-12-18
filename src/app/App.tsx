import { lazy, Suspense, useEffect, type ReactNode } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { PublicLayout } from "../components/layout/PublicLayout";

const HomePage = lazy(() => import("../pages/public/HomePage").then((module) => ({ default: module.HomePage })));
const AboutPage = lazy(() => import("../pages/public/AboutPage").then((module) => ({ default: module.AboutPage })));
const AcademicsPage = lazy(() => import("../pages/public/AcademicsPage").then((module) => ({ default: module.AcademicsPage })));
const AdmissionsPage = lazy(() => import("../pages/public/AdmissionsPage").then((module) => ({ default: module.AdmissionsPage })));
const FacilitiesPage = lazy(() => import("../pages/public/FacilitiesPage").then((module) => ({ default: module.FacilitiesPage })));
const EventsPage = lazy(() => import("../pages/public/EventsPage").then((module) => ({ default: module.EventsPage })));
const GalleryPage = lazy(() => import("../pages/public/GalleryPage").then((module) => ({ default: module.GalleryPage })));
const ContactPage = lazy(() => import("../pages/public/ContactPage").then((module) => ({ default: module.ContactPage })));
const MandatoryDisclosurePage = lazy(() => import("../pages/public/MandatoryDisclosurePage").then((module) => ({ default: module.MandatoryDisclosurePage })));
const PrivacyPage = lazy(() => import("../pages/public/PrivacyPage").then((module) => ({ default: module.PrivacyPage })));
const LoginRoute = lazy(() => import("./AuthRoutes").then((module) => ({ default: module.LoginRoute })));
const DashboardRoute = lazy(() => import("./AuthRoutes").then((module) => ({ default: module.DashboardRoute })));

/** Keeps navigation focused at the top of each page or linked section. */
function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
      }
      return;
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
}

/** Shows the local school logo only while a route's code is loading. */
function PageLoader() {
  return (
    <div className="home-splash" role="status" aria-label="Loading page">
      <div className="home-splash-content">
        <img className="home-splash-logo" src="/images/tv-logo.png" alt="TV School" />
        <span className="home-splash-caption" aria-hidden="true">Loading school website</span>
        <span className="home-splash-track" aria-hidden="true"><span /></span>
      </div>
    </div>
  );
}

/** Applies in-page links after a lazy-loaded page has mounted its target. */
function PageHashScroll() {
  const { hash } = useLocation();

  useEffect(() => {
    const target = hash ? document.getElementById(hash.slice(1)) : null;
    target?.scrollIntoView({ behavior: "smooth" });
  }, [hash]);

  return null;
}

/** Creates a suspense boundary so each page loads when it is first visited. */
function Page({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<PageLoader />}>
      <PageHashScroll />
      {children}
    </Suspense>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollManager />
      <Routes>
        <Route path="/" element={<PublicLayout><Page><HomePage /></Page></PublicLayout>} />
        <Route path="/about" element={<PublicLayout><Page><AboutPage /></Page></PublicLayout>} />
        <Route path="/academics" element={<PublicLayout><Page><AcademicsPage /></Page></PublicLayout>} />
        <Route path="/admissions" element={<PublicLayout><Page><AdmissionsPage /></Page></PublicLayout>} />
        <Route path="/facilities" element={<PublicLayout><Page><FacilitiesPage /></Page></PublicLayout>} />
        <Route path="/events" element={<PublicLayout><Page><EventsPage /></Page></PublicLayout>} />
        <Route path="/gallery" element={<PublicLayout><Page><GalleryPage /></Page></PublicLayout>} />
        <Route path="/contact" element={<PublicLayout><Page><ContactPage /></Page></PublicLayout>} />
        <Route path="/mandatory-disclosure" element={<PublicLayout><Page><MandatoryDisclosurePage /></Page></PublicLayout>} />
        <Route path="/privacy" element={<PublicLayout><Page><PrivacyPage /></Page></PublicLayout>} />
        <Route path="/login" element={<PublicLayout><Page><LoginRoute /></Page></PublicLayout>} />
        <Route path="/dashboard" element={<Page><DashboardRoute /></Page>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

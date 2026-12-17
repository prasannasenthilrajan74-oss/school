import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { PublicLayout } from "../components/layout/PublicLayout";
import { AuthProvider } from "../features/auth/context/AuthContext";
import { HomePage } from "../pages/public/HomePage";
import { AboutPage } from "../pages/public/AboutPage";
import { AcademicsPage } from "../pages/public/AcademicsPage";
import { AdmissionsPage } from "../pages/public/AdmissionsPage";
import { FacilitiesPage } from "../pages/public/FacilitiesPage";
import { EventsPage } from "../pages/public/EventsPage";
import { GalleryPage } from "../pages/public/GalleryPage";
import { ContactPage } from "../pages/public/ContactPage";
import { MandatoryDisclosurePage } from "../pages/public/MandatoryDisclosurePage";
import { PrivacyPage } from "../pages/public/PrivacyPage";
import { LoginPage } from "../pages/auth/LoginPage";
import { DashboardPage, RequireDashboardAuth } from "../pages/dashboard/DashboardPage";

function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ScrollManager />
        <Routes>
          <Route path="/" element={<PublicLayout><HomePage /></PublicLayout>} />
          <Route path="/about" element={<PublicLayout><AboutPage /></PublicLayout>} />
          <Route path="/academics" element={<PublicLayout><AcademicsPage /></PublicLayout>} />
          <Route path="/admissions" element={<PublicLayout><AdmissionsPage /></PublicLayout>} />
          <Route path="/facilities" element={<PublicLayout><FacilitiesPage /></PublicLayout>} />
          <Route path="/events" element={<PublicLayout><EventsPage /></PublicLayout>} />
          <Route path="/gallery" element={<PublicLayout><GalleryPage /></PublicLayout>} />
          <Route path="/contact" element={<PublicLayout><ContactPage /></PublicLayout>} />
          <Route
            path="/mandatory-disclosure"
            element={<PublicLayout><MandatoryDisclosurePage /></PublicLayout>}
          />
          <Route path="/privacy" element={<PublicLayout><PrivacyPage /></PublicLayout>} />

          <Route path="/login" element={<PublicLayout><LoginPage /></PublicLayout>} />
          <Route
            path="/dashboard"
            element={
              <RequireDashboardAuth>
                <DashboardPage />
              </RequireDashboardAuth>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

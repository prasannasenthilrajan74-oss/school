import { lazy, Suspense } from "react";
import { AuthProvider } from "../features/auth/context/AuthContext";

const LoginPage = lazy(() => import("../pages/auth/LoginPage").then((module) => ({ default: module.LoginPage })));
const DashboardPage = lazy(() => import("../pages/dashboard/DashboardPage").then((module) => ({ default: module.DashboardPage })));
const DashboardGuard = lazy(() => import("../pages/dashboard/DashboardPage").then((module) => ({ default: module.RequireDashboardAuth })));

/** Loads the login screen only after a visitor opens the portal route. */
export function LoginRoute() {
  return (
    <AuthProvider>
      <Suspense fallback={<PortalLoader />}>
        <LoginPage />
      </Suspense>
    </AuthProvider>
  );
}

/** Loads dashboard code only for an authenticated portal visit. */
export function DashboardRoute() {
  return (
    <AuthProvider>
      <Suspense fallback={<PortalLoader />}>
        <DashboardGuard>
          <DashboardPage />
        </DashboardGuard>
      </Suspense>
    </AuthProvider>
  );
}

/** Gives portal chunks a small accessible loading message while downloading. */
function PortalLoader() {
  return <div className="container route-loader" role="status">Loading secure portal…</div>;
}

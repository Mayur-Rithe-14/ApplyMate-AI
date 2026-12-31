import {BrowserRouter, Routes, Route, Navigate} from "react-router-dom";

import {useAuth} from "./context/AuthContext";

import AppLayout from "./components/layout/AppLayout";
import CompanyLayout from "./components/layout/CompanyLayout";
import AdminLayout from "./components/layout/AdminLayout";

import Dashboard from "./pages/Dashboard";
import BrowseJobs from "./pages/BrowseJobs";
import JobDetails from "./pages/JobDetails";
import CVMatching from "./pages/CVMatching";
import CompanyDashboard from "./pages/company/CompanyDashboard";
import PostJob from "./pages/company/PostJob";
import Companies from "./pages/admin/Companies";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import CompanyRegister from "./pages/auth/CompanyRegister";
import AdminDashboard from "./pages/admin/AdminDashboard";
import Jobs from "./pages/admin/Jobs";
import CompanyJobDetails from "./pages/company/CompanyJobDetails";
import MyApplications from "./pages/MyApplications";
import CompanyApplications from "./pages/company/CompanyApplications";
import CoverLetter from "./pages/CoverLetter";
import Interview from "./pages/Interview";

// Authentication protection
const ProtectedRoute = ({children}) => {
  const {user, loading} = useAuth();

  if (loading) {
    return <div className="auth-loading">Checking authentication...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// Role-based protection
const RoleRoute = ({allowedRole, children}) => {
  const {user} = useAuth();

  if (user?.role !== allowedRole) {
    if (user?.role === "admin") {
      return <Navigate to="/admin/dashboard" replace />;
    }

    if (user?.role === "company") {
      return <Navigate to="/company" replace />;
    }

    return <Navigate to="/" replace />;
  }

  return children;
};

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/company/register" element={<CompanyRegister />} />

        {/* Job Seeker Routes */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <RoleRoute allowedRole="user">
                <AppLayout>
                  <Dashboard />
                </AppLayout>
              </RoleRoute>
            </ProtectedRoute>
          }
        />

        {/* AI CV Matching Route */}
        <Route
          path="/matching"
          element={
            <ProtectedRoute>
              <RoleRoute allowedRole="user">
                <AppLayout>
                  <CVMatching />
                </AppLayout>
              </RoleRoute>
            </ProtectedRoute>
          }
        />

        {/* AI Cover Letter Route */}
        <Route
          path="/cover-letters"
          element={
            <ProtectedRoute>
              <RoleRoute allowedRole="user">
                <AppLayout>
                  <CoverLetter />
                </AppLayout>
              </RoleRoute>
            </ProtectedRoute>
          }
        />

        {/* AI Interview Preparation Route */}
        <Route
          path="/interview"
          element={
            <ProtectedRoute>
              <RoleRoute allowedRole="user">
                <AppLayout>
                  <Interview />
                </AppLayout>
              </RoleRoute>
            </ProtectedRoute>
          }
        />

        {/* Browse Jobs Route */}
        <Route
          path="/jobs"
          element={
            <ProtectedRoute>
              <RoleRoute allowedRole="user">
                <AppLayout>
                  <BrowseJobs />
                </AppLayout>
              </RoleRoute>
            </ProtectedRoute>
          }
        />

        {/* Individual Job Details Route */}
        <Route
          path="/jobs/:id"
          element={
            <ProtectedRoute>
              <RoleRoute allowedRole="user">
                <AppLayout>
                  <JobDetails />
                </AppLayout>
              </RoleRoute>
            </ProtectedRoute>
          }
        />

        {/* My Applications Route */}
        <Route
          path="/applications"
          element={
            <ProtectedRoute>
              <RoleRoute allowedRole="user">
                <AppLayout>
                  <MyApplications />
                </AppLayout>
              </RoleRoute>
            </ProtectedRoute>
          }
        />

        {/* Company Routes */}
        <Route
          path="/company"
          element={
            <ProtectedRoute>
              <RoleRoute allowedRole="company">
                <CompanyLayout>
                  <CompanyDashboard />
                </CompanyLayout>
              </RoleRoute>
            </ProtectedRoute>
          }
        />

        <Route
          path="/company/jobs/new"
          element={
            <ProtectedRoute>
              <RoleRoute allowedRole="company">
                <CompanyLayout>
                  <PostJob />
                </CompanyLayout>
              </RoleRoute>
            </ProtectedRoute>
          }
        />

        {/* Company Applications Route */}
        <Route
          path="/company/applications"
          element={
            <ProtectedRoute>
              <RoleRoute allowedRole="company">
                <CompanyLayout>
                  <CompanyApplications />
                </CompanyLayout>
              </RoleRoute>
            </ProtectedRoute>
          }
        />

        {/* Admin Routes */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <RoleRoute allowedRole="admin">
                <Navigate to="/admin/companies" replace />
              </RoleRoute>
            </ProtectedRoute>
          }
        />

        {/* Admin Dashboard */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute>
              <RoleRoute allowedRole="admin">
                <AdminLayout>
                  <AdminDashboard />
                </AdminLayout>
              </RoleRoute>
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/companies"
          element={
            <ProtectedRoute>
              <RoleRoute allowedRole="admin">
                <AdminLayout>
                  <Companies />
                </AdminLayout>
              </RoleRoute>
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/jobs"
          element={
            <ProtectedRoute>
              <RoleRoute allowedRole="admin">
                <AdminLayout>
                  <Jobs />
                </AdminLayout>
              </RoleRoute>
            </ProtectedRoute>
          }
        />

        <Route
          path="/company/jobs/:id"
          element={
            <ProtectedRoute>
              <RoleRoute allowedRole="company">
                <CompanyLayout>
                  <CompanyJobDetails />
                </CompanyLayout>
              </RoleRoute>
            </ProtectedRoute>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;

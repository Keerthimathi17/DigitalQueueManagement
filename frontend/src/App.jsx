
import { BrowserRouter, Routes, Route } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";

// Authentication
import LandingPage from "./pages/auth/LandingPage";
import StudentLogin from "./pages/auth/StudentLogin";
import StudentSignup from "./pages/auth/StudentSignup";
import StaffLogin from "./pages/auth/StaffLogin";
import AdminLogin from "./pages/auth/AdminLogin";

// Student pages
import StudentDashboard from "./pages/student/StudentDashboard";
import GenerateToken from "./pages/student/GenerateToken";
import TokenDetails from "./pages/student/TokenDetails";
import TokenHistory from "./pages/student/TokenHistory";
import Notifications from "./pages/student/Notifications";
import Settings from "./pages/student/Settings";

// Staff pages
import StaffDashboard from "./pages/staff/StaffDashboard";

// Admin pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import ManageQueue from "./pages/admin/ManageQueue";
import ManageStudents from "./pages/admin/ManageStudents";
import ManageStaff from "./pages/admin/ManageStaff";
import ManageServices from "./pages/admin/ManageServices";

function App() {
  const protectedPage = (roles, page) => (
    <ProtectedRoute roles={roles}>{page}</ProtectedRoute>
  );

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/student-login" element={<StudentLogin />} />
        <Route path="/student-signup" element={<StudentSignup />} />
        <Route path="/staff-login" element={<StaffLogin />} />
        <Route path="/admin-login" element={<AdminLogin />} />

        <Route path="/student-dashboard" element={protectedPage(["student"], <StudentDashboard />)} />
        <Route path="/generate-token" element={protectedPage(["student", "staff"], <GenerateToken />)} />
        <Route path="/token-details" element={protectedPage(["student", "staff"], <TokenDetails />)} />
        <Route path="/token-history" element={protectedPage(["student", "staff"], <TokenHistory />)} />
        <Route path="/notifications" element={protectedPage(["student", "staff", "admin"], <Notifications />)} />
        <Route path="/settings" element={protectedPage(["student", "staff", "admin"], <Settings />)} />

        <Route path="/staff-dashboard" element={protectedPage(["staff"], <StaffDashboard />)} />

        <Route path="/admin-dashboard" element={protectedPage(["admin"], <AdminDashboard />)} />
        <Route path="/manage-queue" element={protectedPage(["admin"], <ManageQueue />)} />
        <Route path="/manage-students" element={protectedPage(["admin"], <ManageStudents />)} />
        <Route path="/manage-staff" element={protectedPage(["admin"], <ManageStaff />)} />
        <Route path="/manage-services" element={protectedPage(["admin"], <ManageServices />)} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

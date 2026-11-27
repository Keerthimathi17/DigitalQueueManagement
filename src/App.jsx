
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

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

// Staff pages
import StaffDashboard from "./pages/staff/StaffDashboard";

// Admin pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import ManageQueue from "./pages/admin/ManageQueue";
import ManageStudents from "./pages/admin/ManageStudents";
import ManageStaff from "./pages/admin/ManageStaff";
import ManageServices from "./pages/admin/ManageServices";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Authentication */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/student-login" element={<StudentLogin />} />
        <Route path="/student-signup" element={<StudentSignup />} />
        <Route path="/staff-login" element={<StaffLogin />} />
        <Route path="/admin-login" element={<AdminLogin />} />

        {/* Student portal */}
        <Route path="/student-dashboard" element={<StudentDashboard />} />
        <Route path="/generate-token" element={<GenerateToken />} />
        <Route path="/token-details" element={<TokenDetails />} />
        <Route path="/token-history" element={<TokenHistory />} />

        {/* Staff portal */}
        <Route path="/staff-dashboard" element={<StaffDashboard />} />

        {/* Admin portal */}
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path="/manage-queue" element={<ManageQueue />} />
        <Route path="/manage-students" element={<ManageStudents />} />
        <Route path="/manage-staff" element={<ManageStaff />} />
        <Route path="/manage-services" element={<ManageServices />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

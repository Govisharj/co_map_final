import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import AdminDashboard from "./pages/AdminDashboard";
import StaffDashboard from "./pages/StaffDashboard";
import StaffEnrollSubject from "./pages/StaffEnrollSubject";
import MySubjects from "./pages/MySubjects";
import UploadStudents from "./pages/UploadStudents";
import UploadAssessments from "./pages/UploadAssessments";
import UploadSAT from "./pages/UploadSAT";
import SATCOMapping from "./pages/SATCOMapping";
import CATCOMapping from "./pages/CATCOMapping";
import UploadCAT from "./pages/UploadCAT";
import UploadAssignment from "./pages/UploadAssignment";
import UploadEndSem from "./pages/UploadEndSem";
import EndSemCOMapping from "./pages/EndSemCOMapping";
import ViewMarks from "./pages/ViewMarks";
import COAttainment from "./pages/COAttainment";
import COBalance from "./pages/COBalance";
import Regulations from "./pages/Regulations";
import DepartmentReports from "./pages/DepartmentReports";
import AdminSubjects from "./pages/AdminSubjects";
import AllSubjects from "./pages/AllSubjects";
import RegulationQuestionTemplates from "./pages/RegulationQuestionTemplates";
import FeedbackAnalysis from "./pages/FeedbackAnalysis";

// Protected Route Component
const ProtectedRoute = ({ children, adminOnly = false, staffOnly = false }) => {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user"));

  if (!token || !user) {
    return <Navigate to="/" replace />;
  }

  // Admin only routes
  if (adminOnly && user.role !== "admin") {
    return <Navigate to="/staff-dashboard" replace />;
  }

  // Staff only routes
  if (staffOnly && user.role !== "staff") {
    return <Navigate to="/admin-dashboard" replace />;
  }

  return children;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login/:role" element={<Login />} />
        <Route path="/signup/:role" element={<Signup />} />
        
        <Route
          path="/admin-dashboard"
          element={
            <ProtectedRoute adminOnly={true}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/staff-dashboard"
          element={
            <ProtectedRoute staffOnly={true}>
              <StaffDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/staff/enroll-subject"
          element={
            <ProtectedRoute staffOnly={true}>
              <StaffEnrollSubject />
            </ProtectedRoute>
          }
        />

        <Route
          path="/my-subjects"
          element={
            <ProtectedRoute staffOnly={true}>
              <MySubjects />
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/upload-students/:subjectId"
          element={
            <ProtectedRoute staffOnly={true}>
              <UploadStudents />
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/assessments/:subjectId"
          element={
            <ProtectedRoute staffOnly={true}>
              <UploadAssessments />
            </ProtectedRoute>
          }
        />

        <Route
          path="/sat-co-mapping/:subjectId"
          element={
            <ProtectedRoute staffOnly={true}>
              <SATCOMapping />
            </ProtectedRoute>
          }
        />

        <Route
          path="/cat-co-mapping/:subjectId"
          element={
            <ProtectedRoute staffOnly={true}>
              <CATCOMapping />
            </ProtectedRoute>
          }
        />

        <Route
          path="/upload-cat/:subjectId"
          element={
            <ProtectedRoute staffOnly={true}>
              <UploadCAT />
            </ProtectedRoute>
          }
        />

        <Route
          path="/upload-sat/:subjectId"
          element={
            <ProtectedRoute staffOnly={true}>
              <UploadSAT />
            </ProtectedRoute>
          }
        />

        <Route
          path="/upload-assignment/:subjectId"
          element={
            <ProtectedRoute staffOnly={true}>
              <UploadAssignment />
            </ProtectedRoute>
          }
        />

        <Route
          path="/endsem-co-mapping/:subjectId"
          element={
            <ProtectedRoute staffOnly={true}>
              <EndSemCOMapping />
            </ProtectedRoute>
          }
        />

        <Route
          path="/upload-endsem/:subjectId"
          element={
            <ProtectedRoute staffOnly={true}>
              <UploadEndSem />
            </ProtectedRoute>
          }
        />

        <Route
          path="/view-marks/:subjectId"
          element={
            <ProtectedRoute staffOnly={true}>
              <ViewMarks />
            </ProtectedRoute>
          }
        />

        <Route
          path="/co-attainment/:subjectId"
          element={
            <ProtectedRoute staffOnly={true}>
              <COAttainment />
            </ProtectedRoute>
          }
        />

        <Route
          path="/co-balance/:baseSubjectId"
          element={
            <ProtectedRoute adminOnly={true}>
              <COBalance />
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/regulations"
          element={
            <ProtectedRoute adminOnly={true}>
              <Regulations />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin-subjects"
          element={
            <ProtectedRoute adminOnly={true}>
              <AdminSubjects />
            </ProtectedRoute>
          }
        />

        <Route
          path="/all-subjects"
          element={
            <ProtectedRoute adminOnly={true}>
              <AllSubjects />
            </ProtectedRoute>
          }
        />

        <Route
          path="/department-reports"
          element={
            <ProtectedRoute adminOnly={true}>
              <DepartmentReports />
            </ProtectedRoute>
          }
        />

        <Route
          path="/regulation-question-templates"
          element={
            <ProtectedRoute adminOnly={true}>
              <RegulationQuestionTemplates />
            </ProtectedRoute>
          }
        />

        <Route
          path="/feedback-analysis"
          element={
            <ProtectedRoute adminOnly={true}>
              <FeedbackAnalysis />
            </ProtectedRoute>
          }
        />

        {/* Catch all - redirect to appropriate dashboard */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

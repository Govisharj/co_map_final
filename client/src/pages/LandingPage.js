import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/LandingPage.css";

function LandingPage() {
  const [selectedRole, setSelectedRole] = useState(null);
  const navigate = useNavigate();

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    navigate(`/login/${role}`);
  };

  return (
    <div className="landing-container">
      <div className="landing-content">
        <div className="landing-header">
          <div className="college-logo">
            <div className="logo-circle">SSN</div>
          </div>
          <h1>SSN College of Engineering</h1>
          <h2>Smart Curriculum Mapping System</h2>
          <p className="tagline">Streamline Academic Excellence Through Data-Driven Insights</p>
        </div>

        <div className="role-selection">
          <h3>Select Your Role to Continue</h3>
          <div className="role-cards">
            <div className="role-card admin-card">
              <div className="role-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z"/>
                  <path d="M12 11c1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3 1.34 3 3 3z"/>
                  <path d="M12 14c-3.31 0-6 2.69-6 6h12c0-3.31-2.69-6-6-6z"/>
                </svg>
              </div>
              <h4>Admin / HOD</h4>
              <p>Head of Department</p>
              <ul>
                <li>Manage Regulations</li>
                <li>Set Thresholds</li>
                <li>View Reports</li>
                <li>Manage Staff</li>
              </ul>
              <div className="role-buttons">
                <button className="role-btn admin-btn" onClick={() => handleRoleSelect("admin")}>
                  Login
                </button>
                <button className="role-btn signup-btn" onClick={() => navigate("/signup/admin")}>
                  Sign Up
                </button>
              </div>
            </div>

            <div className="role-card staff-card">
              <div className="role-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                  <circle cx="12" cy="7" r="4"/>
                  <path d="M16 11l5 5"/>
                  <path d="M21 11l-5 5"/>
                </svg>
              </div>
              <h4>Staff / Faculty</h4>
              <p>Teaching Staff</p>
              <ul>
                <li>Enroll Subjects</li>
                <li>Upload Students</li>
                <li>Upload Assessments</li>
                <li>Track Performance</li>
              </ul>
              <div className="role-buttons">
                <button className="role-btn staff-btn" onClick={() => handleRoleSelect("staff")}>
                  Login
                </button>
                <button className="role-btn signup-btn" onClick={() => navigate("/signup/staff")}>
                  Sign Up
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="landing-footer">
          <p>© 2024 SSN College of Engineering. All rights reserved.</p>
          <p className="help-text">Need help? Contact IT Support</p>
        </div>
      </div>
    </div>
  );
}

export default LandingPage;

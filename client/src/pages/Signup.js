import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import "../styles/Login.css";

function Signup() {
  const { role } = useParams(); // Get role from URL
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    department: ""
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  const isAdmin = role === "admin";

  // Clear errors and form when component mounts or role changes
  useEffect(() => {
    setError("");
    setSuccess("");
    setFormData({
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      department: ""
    });
  }, [role]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError("");
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    // Validate email domain
    if (!formData.email.endsWith("@ssn.edu.in")) {
      setError("Only @ssn.edu.in email addresses are allowed");
      setLoading(false);
      return;
    }

    // Validate password match
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    }

    // Validate password length
    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters long");
      setLoading(false);
      return;
    }

    try {
      const res = await axios.post("http://localhost:5000/api/register", {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: role,
        department: formData.department
      });

      setSuccess("Registration successful! Redirecting to login...");
      
      // Redirect to login after 2 seconds
      setTimeout(() => {
        navigate(`/login/${role}`);
      }, 2000);

    } catch (err) {
      setError(err.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="logo-small">SSN</div>
          <h1>{isAdmin ? "Admin / HOD" : "Staff"} Registration</h1>
          <p>SSN College of Engineering</p>
          <p className="role-badge">{isAdmin ? "Head of Department" : "Faculty Member"}</p>
        </div>

        <form onSubmit={handleSignup} className="login-form">
          {error && (
            <div className="error-message" style={{ marginBottom: '1rem' }}>
              ❌ {error}
            </div>
          )}
          {success && (
            <div className="success-message" style={{ marginBottom: '1rem' }}>
              ✅ {success}
            </div>
          )}

          {isAdmin && !error && !success && (
            <div className="info-message" style={{
              background: '#e8f4f8',
              padding: '0.75rem',
              borderRadius: '5px',
              fontSize: '0.85rem',
              color: '#0c5460',
              marginBottom: '1rem',
              border: '1px solid #bee5eb'
            }}>
              <strong>💡 Note:</strong> Admin accounts are for HODs/Department Heads. If you also teach classes, you can create a separate staff account with a different email.
            </div>
          )}

          <div className="input-group">
            <label>Full Name *</label>
            <input
              type="text"
              name="name"
              placeholder="Enter your full name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="input-group">
            <label>SSN Email Address *</label>
            <input
              type="email"
              name="email"
              placeholder="your.email@ssn.edu.in"
              value={formData.email}
              onChange={handleChange}
              required
            />
            <small>Only @ssn.edu.in emails are allowed</small>
          </div>

          <div className="input-group">
            <label>Department *</label>
            <select
              name="department"
              value={formData.department}
              onChange={handleChange}
              required
            >
              <option value="">Select Department</option>
              <option value="CSE">Computer Science and Engineering</option>
              <option value="ECE">Electronics and Communication Engineering</option>
              <option value="EEE">Electrical and Electronics Engineering</option>
              <option value="MECH">Mechanical Engineering</option>
              <option value="CIVIL">Civil Engineering</option>
              <option value="IT">Information Technology</option>
              <option value="BME">Biomedical Engineering</option>
              <option value="CHEM">Chemical Engineering</option>
            </select>
          </div>

          <div className="input-group">
            <label>Password *</label>
            <input
              type="password"
              name="password"
              placeholder="Enter password (min 6 characters)"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          <div className="input-group">
            <label>Confirm Password *</label>
            <input
              type="password"
              name="confirmPassword"
              placeholder="Re-enter password"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? "Registering..." : "Sign Up"}
          </button>

          <div className="login-footer">
            <button 
              type="button" 
              onClick={() => navigate(`/login/${role}`)} 
              className="back-btn"
            >
              Already have an account? Login
            </button>
            <button 
              type="button" 
              onClick={() => navigate("/")} 
              className="back-btn"
            >
              ← Back to Role Selection
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Signup;

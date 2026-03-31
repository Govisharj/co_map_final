import React, { useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import "../styles/Login.css";

function Login() {
  const { role } = useParams(); // Get role from URL
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const isAdmin = role === "admin";

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await axios.post("http://localhost:5000/api/login", {
        email,
        password
      });

      // Verify role matches
      if (res.data.user.role !== role) {
        setError(`This is ${isAdmin ? "Admin" : "Staff"} login. Please use the correct login page.`);
        setLoading(false);
        return;
      }

      // Store token and user info
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      // Navigate based on role
      if (res.data.user.role === "admin") {
        navigate("/admin-dashboard");
      } else {
        navigate("/staff-dashboard");
      }

    } catch (err) {
      setError(err.response?.data?.message || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="logo-small">SSN</div>
          <h1>{isAdmin ? "Admin / HOD" : "Staff"} Login</h1>
          <p>SSN College of Engineering</p>
          <p className="role-badge">{isAdmin ? "Head of Department" : "Faculty Member"}</p>
        </div>

        <form onSubmit={handleLogin} className="login-form">
          {error && <div className="error-message">{error}</div>}

          <div className="input-group">
            <label>SSN Email Address</label>
            <input
              type="email"
              placeholder="your.email@ssn.edu.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <small>Only @ssn.edu.in emails are allowed</small>
          </div>

          <div className="input-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>

          <div className="login-footer">
            <button 
              type="button" 
              onClick={() => navigate(`/signup/${role}`)} 
              className="back-btn"
            >
              Don't have an account? Sign Up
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

        <div className="help-section">
          <p>Default Credentials for Testing:</p>
          {isAdmin ? (
            <>
              <small>HOD CSE: hod.cse@ssn.edu.in / admin123</small>
              <small style={{ display: 'block', marginTop: '0.5rem', color: '#999' }}>
                Note: Admins can have separate staff accounts for teaching
              </small>
            </>
          ) : (
            <small>Staff: emp001@ssn.edu.in / staff123</small>
          )}
        </div>
      </div>
    </div>
  );
}

export default Login;

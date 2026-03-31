import React from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Navbar.css";

function Navbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/");
  };

  const handleDashboard = () => {
    if (user?.role === "admin") {
      navigate("/admin-dashboard");
    } else {
      navigate("/staff-dashboard");
    }
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <h2>Smart Curriculum Mapping</h2>
      </div>
      <div className="navbar-menu">
        <span className="user-info">
          {user?.name} ({user?.role === "admin" ? "HOD" : "Staff"})
        </span>
        <button onClick={handleDashboard} className="nav-btn">
          Dashboard
        </button>
        <button onClick={handleLogout} className="nav-btn logout-btn">
          Logout
        </button>
      </div>
    </nav>
  );
}

export default Navbar;

import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "../styles/Dashboard.css";

function Dashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");
  const role = user?.role;

  const [regulations, setRegulations] = useState([]);
  const [form, setForm] = useState({
    college: "",
    department: "",
    regulation: "",
    semester: "",
    yearLevel: "",
    academicYear: "",
    subjectCode: "",
    subjectName: "",
    credits: "",
    subjectType: "Theory",
    threshold: ""
  });

  // Fetch regulations on mount
  useEffect(() => {
    const fetchRegulations = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/regulations/active", {
          headers: { Authorization: `Bearer ${token}` }
        });
        setRegulations(res.data);
      } catch (error) {
        console.error("Error fetching regulations:", error);
      }
    };
    fetchRegulations();
  }, [token]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // Auto-fetch subject when subjectCode + regulation + academicYear changes
  useEffect(() => {
    const fetchSubject = async () => {
      if (form.subjectCode && form.regulation && form.academicYear) {
        try {
          const res = await axios.post(
            "http://localhost:5000/api/get-subject",
            {
              subjectCode: form.subjectCode,
              regulation: form.regulation,
              academicYear: form.academicYear
            },
            {
              headers: { Authorization: `Bearer ${token}` }
            }
          );

          if (res.data) {
            setForm((prev) => ({
              ...prev,
              subjectName: res.data.subjectName,
              credits: res.data.credits,
              subjectType: res.data.subjectType,
              threshold: res.data.threshold
            }));
          }
        } catch (error) {
          // Subject not found, do nothing
        }
      }
    };

    fetchSubject();
  }, [form.subjectCode, form.regulation, form.academicYear, token]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await axios.post(
        "http://localhost:5000/api/create-subject",
        form,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      const subjectId = res.data._id;
      navigate(`/upload-students/${subjectId}`);

    } catch (error) {
      alert(error.response?.data?.message || "Error saving subject");
    }
  };

  return (
    <div className="dashboard-container">
      <Navbar />
      <div className="dashboard-content">
        <div className="dashboard-header">
          <h2>Subject Management</h2>
          <p>Create or update subject details and set thresholds for curriculum mapping</p>
        </div>

        <div className="form-container">
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label>College Name *</label>
                <input
                  name="college"
                  placeholder="e.g., ABC Engineering College"
                  value={form.college}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Department *</label>
                <input
                  name="department"
                  placeholder="e.g., Computer Science"
                  value={form.department}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Regulation {regulations.length > 0 ? '*' : '(Optional - Create regulations first)'}</label>
                <select
                  name="regulation"
                  value={form.regulation}
                  onChange={handleChange}
                  required={regulations.length > 0}
                >
                  <option value="">Select Regulation</option>
                  {regulations.map((reg) => (
                    <option key={reg._id} value={reg.code}>
                      {reg.code} - {reg.name}
                    </option>
                  ))}
                </select>
                {regulations.length === 0 && (
                  <small style={{ color: '#ff6b6b', marginTop: '0.25rem', display: 'block' }}>
                    No regulations found. Go to Regulations page to create one.
                  </small>
                )}
              </div>

              <div className="form-group">
                <label>Academic Year *</label>
                <input
                  name="academicYear"
                  placeholder="e.g., 2024-2025"
                  value={form.academicYear}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Semester *</label>
                <select
                  name="semester"
                  value={form.semester}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Semester</option>
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                    <option key={sem} value={sem}>
                      Semester {sem}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Year Level *</label>
                <select
                  name="yearLevel"
                  value={form.yearLevel}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Year</option>
                  <option value="1">1st Year</option>
                  <option value="2">2nd Year</option>
                  <option value="3">3rd Year</option>
                  <option value="4">4th Year</option>
                </select>
              </div>

              <div className="form-group">
                <label>Subject Code *</label>
                <input
                  name="subjectCode"
                  placeholder="e.g., CS101"
                  value={form.subjectCode}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Subject Name *</label>
                <input
                  name="subjectName"
                  placeholder="e.g., Data Structures"
                  value={form.subjectName}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Credits *</label>
                <input
                  name="credits"
                  type="number"
                  placeholder="e.g., 4"
                  value={form.credits}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Subject Type *</label>
                <select
                  name="subjectType"
                  value={form.subjectType}
                  onChange={handleChange}
                  required
                >
                  <option value="Theory">Theory</option>
                  <option value="Lab">Lab</option>
                  <option value="Project">Project</option>
                </select>
              </div>

              <div className="form-group">
                <label>Threshold (%) {role === "admin" ? "*" : "(Admin Only)"}</label>
                <input
                  name="threshold"
                  type="number"
                  placeholder="e.g., 50"
                  value={form.threshold}
                  onChange={handleChange}
                  disabled={role !== "admin"}
                  className={role === "admin" ? "admin-only" : ""}
                  required={role === "admin"}
                />
              </div>
            </div>

            <button type="submit" className="submit-btn">
              Save Subject & Upload Students
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;

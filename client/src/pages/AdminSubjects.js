import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "../styles/Dashboard.css";

function AdminSubjects() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");

  const [regulations, setRegulations] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [subjects, setSubjects] = useState([]);
  const [form, setForm] = useState({
    department: user?.department || "",
    regulation: "",
    semester: "",
    yearLevel: "",
    academicYear: "",
    subjectCode: "",
    subjectName: "",
    credits: "",
    subjectType: "Theory",
    numberOfSections: 1,
    numberOfExperiments: 0,
    threshold: 50
  });

  useEffect(() => {
    if (user?.role !== "admin") {
      navigate("/");
      return;
    }
    fetchRegulations();
    fetchSubjects();
  }, []);
  // Fetch admin-created subjects
  const fetchSubjects = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/admin-subjects", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSubjects(res.data);
    } catch (error) {
      console.error("Error fetching admin subjects:", error);
    }
  };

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

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    setForm(prev => {
      const updated = { ...prev, [name]: value };

      // Reset semester when year level changes
      if (name === "yearLevel") {
        updated.semester = "";
      }

      return updated;
    });
  };

  // Get available semesters based on year level
  const getAvailableSemesters = () => {
    if (!form.yearLevel) return [];
    const year = parseInt(form.yearLevel);
    return [year * 2 - 1, year * 2]; // 1st year: [1,2], 2nd year: [3,4], etc.
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(
        "http://localhost:5000/api/base-subjects",
        form,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("Base subject created successfully!");
      setShowForm(false);
      setForm({
        department: user?.department || "",
        regulation: "",
        semester: "",
        yearLevel: "",
        academicYear: "",
    subjectCode: "",
    subjectName: "",
    credits: "",
    subjectType: "Theory",
    numberOfSections: 1,
    numberOfExperiments: 0,
    threshold: 50
  });
      fetchSubjects();
    } catch (error) {
      alert(error.response?.data?.message || "Error creating subject");
    }
  };

  return (
    <div className="dashboard-container">
      <Navbar />
      <div className="dashboard-content">
        <div className="dashboard-header">
          <h2>Create Base Subjects</h2>
          <p>Create subjects with thresholds for your department</p>
        </div>

        <div className="quick-actions">
          <button 
            onClick={() => setShowForm(!showForm)} 
            className="action-btn primary"
            style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}
          >
            {showForm ? "Cancel" : "+ Create New Subject"}
          </button>
        </div>

        {showForm && (
          <div className="form-container">
            <h3>Subject Details</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Department *</label>
                  <input
                    name="department"
                    value={form.department}
                    onChange={handleChange}
                    placeholder="e.g., CSE, ECE"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Regulation *</label>
                  <select
                    name="regulation"
                    value={form.regulation}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Regulation</option>
                    {regulations.map((reg) => (
                      <option key={reg._id} value={reg.code}>
                        {reg.code} - {reg.name}
                      </option>
                    ))}
                  </select>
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
                  <label>Year Level *</label>
                  <select name="yearLevel" value={form.yearLevel} onChange={handleChange} required>
                    <option value="">Select Year</option>
                    <option value="1">1st Year</option>
                    <option value="2">2nd Year</option>
                    <option value="3">3rd Year</option>
                    <option value="4">4th Year</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Semester *</label>
                  <select 
                    name="semester" 
                    value={form.semester} 
                    onChange={handleChange} 
                    required
                    disabled={!form.yearLevel}
                  >
                    <option value="">Select Semester</option>
                    {getAvailableSemesters().map((sem) => (
                      <option key={sem} value={sem}>Semester {sem}</option>
                    ))}
                  </select>
                  {!form.yearLevel && <small>Select year level first</small>}
                </div>

                <div className="form-group">
                  <label>Subject Code *</label>
                  <input
                    name="subjectCode"
                    placeholder="e.g., CS201"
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
                  <select name="subjectType" value={form.subjectType} onChange={handleChange} required>
                    <option value="Theory">Theory</option>
                    <option value="Lab">Lab</option>
                    <option value="TCP">TCP (Theory with Practical)</option>
                    <option value="Project">Project</option>
                  </select>
                </div>

                {(form.subjectType === "Lab" || form.subjectType === "TCP") && (
                  <div className="form-group">
                    <label>Number of Experiments *</label>
                    <input
                      name="numberOfExperiments"
                      type="number"
                      placeholder="e.g., 10"
                      value={form.numberOfExperiments}
                      onChange={handleChange}
                      min="1"
                      required
                    />
                    <small>Total experiments for this lab/TCP course</small>
                  </div>
                )}

                <div className="form-group">
                  <label>Number of Sections *</label>
                  <input
                    name="numberOfSections"
                    type="number"
                    placeholder="e.g., 3"
                    value={form.numberOfSections || 1}
                    onChange={handleChange}
                    min="1"
                    max="10"
                    required
                  />
                  <small>Staff will choose from sections A, B, C, etc. based on this number</small>
                </div>

                <div className="form-group">
                  <label>Threshold (%) *</label>
                  <input
                    name="threshold"
                    type="number"
                    placeholder="e.g., 50"
                    value={form.threshold}
                    onChange={handleChange}
                    min="0"
                    max="100"
                    required
                  />
                  <small>Minimum percentage required to pass</small>
                </div>
              </div>

              <div className="form-actions">
                <button type="button" onClick={() => setShowForm(false)} className="cancel-btn">
                  Cancel
                </button>
                <button type="submit" className="submit-btn">
                  Create Base Subject
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="info-box" style={{ marginTop: '2rem', padding: '1.5rem', background: '#e8f4f8', borderRadius: '8px', borderLeft: '4px solid #667eea' }}>
          <h4 style={{ color: '#667eea', marginBottom: '0.5rem' }}>Admin Base Subjects</h4>
          {subjects.length === 0 ? (
            <p>No base subjects found.</p>
          ) : (
            <table style={{ width: '100%', background: '#fff', borderRadius: '6px', borderCollapse: 'collapse', marginTop: '1rem' }}>
              <thead>
                <tr style={{ background: '#f0f4f8' }}>
                  <th>Code</th>
                  <th>Name</th>
                  <th>Dept</th>
                  <th>Regulation</th>
                  <th>Year</th>
                  <th>Sem</th>
                  <th>Section</th>
                  <th>Credits</th>
                  <th>Type</th>
                  <th>Threshold</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {subjects.map((subj) => (
                  <tr key={subj._id}>
                    <td>{subj.subjectCode}</td>
                    <td>{subj.subjectName}</td>
                    <td>{subj.department}</td>
                    <td>{subj.regulation}</td>
                    <td>{subj.yearLevel}</td>
                    <td>{subj.semester}</td>
                    <td>{subj.numberOfSections} Sections</td>
                    <td>{subj.credits}</td>
                    <td>{subj.subjectType}</td>
                    <td>{subj.threshold}%</td>
                    <td>
                      <button 
                        className="view-btn"
                        onClick={() => navigate(`/co-balance/${subj._id}`)}
                        style={{
                          background: '#4caf50',
                          color: 'white',
                          border: 'none',
                          padding: '0.3rem 0.6rem',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '0.8rem'
                        }}
                      >
                        View CO Balance
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminSubjects;

import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "../styles/Dashboard.css";

function StaffDashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");

  const [mySubjects, setMySubjects] = useState([]);
  const [regulations, setRegulations] = useState([]);
  const [showEnrollForm, setShowEnrollForm] = useState(false);

  const [form, setForm] = useState({
    department: user?.department || "",
    regulation: "",
    academicYear: "",
    semester: "",
    yearLevel: "",
    subjectCode: "",
    subjectName: "",
    credits: "",
    subjectType: "Theory",
    className: "",
    section: ""
  });

  useEffect(() => {
    if (user?.role !== "staff") {
      navigate("/");
      return;
    }
    fetchMySubjects();
    fetchRegulations();
  }, []);

  const fetchMySubjects = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/staff-subjects/my-subjects", {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log("📚 Fetched my subjects:", res.data.map(s => ({
        id: s._id,
        code: s.subjectCode,
        name: s.subjectName,
        section: s.section
      })));
      setMySubjects(res.data);
    } catch (error) {
      console.error("Error fetching subjects:", error);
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
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(
        "http://localhost:5000/api/create-subject",
        form,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert("Subject enrolled successfully!");
      const subjectId = res.data._id;
      navigate(`/upload-students/${subjectId}`);
    } catch (error) {
      alert(error.response?.data?.message || "Error enrolling subject");
    }
  };

  return (
    <div className="dashboard-container">
      <Navbar />
      <div className="dashboard-content">
        <div className="dashboard-header">
          <h2>Staff Dashboard</h2>
          <p>Welcome, {user?.name} - {user?.department} Department</p>
        </div>

        {/* Quick Actions */}
        <div className="quick-actions">
          <h3>Quick Actions</h3>
          <div className="action-buttons">
            <button 
              onClick={() => navigate("/staff/enroll-subject")} 
              className="action-btn primary"
            >
              ➕ Enroll New Subject
            </button>
            <button onClick={() => navigate("/my-subjects")} className="action-btn">
              📚 My Subjects
            </button>
          </div>
        </div>

        {/* Enroll Subject Form */}
        {showEnrollForm && (
          <div className="form-container">
            <h3>Enroll New Subject</h3>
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
                  <label>Semester *</label>
                  <select name="semester" value={form.semester} onChange={handleChange} required>
                    <option value="">Select Semester</option>
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                      <option key={sem} value={sem}>Semester {sem}</option>
                    ))}
                  </select>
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
                  <select name="subjectType" value={form.subjectType} onChange={handleChange} required>
                    <option value="Theory">Theory</option>
                    <option value="Lab">Lab</option>
                    <option value="Project">Project</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Class Name *</label>
                  <input
                    name="className"
                    placeholder="e.g., 3rd Year CSE A"
                    value={form.className}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Section *</label>
                  <input
                    name="section"
                    placeholder="e.g., A, B, C"
                    value={form.section}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <button type="submit" className="submit-btn">
                Enroll Subject & Upload Students
              </button>
            </form>
          </div>
        )}

        {/* My Subjects */}
        <div className="my-subjects">
          <h3>My Enrolled Subjects</h3>
          {mySubjects.length === 0 ? (
            <p className="no-data">No subjects enrolled yet. Click "Enroll New Subject" to start.</p>
          ) : (
            <div className="subjects-grid">
              {mySubjects.map((subject) => (
                <div key={subject._id} className="subject-card">
                  <h4>{subject.subjectCode} - Section {subject.section}</h4>
                  <p className="subject-name">{subject.subjectName}</p>
                  <div className="subject-details">
                    <span>📚 {subject.regulation}</span>
                    <span>📅 Sem {subject.semester}</span>
                    <span>🎯 {subject.threshold}%</span>
                    <span>👥 {subject.studentCount || 0} students</span>
                  </div>
                  <div className="subject-actions">
                    <button onClick={() => navigate(`/upload-students/${subject._id}`)} className="action-btn-primary">
                      📋 Upload Students
                    </button>

                    {(subject.subjectType === "Theory" || subject.subjectType === "TCP") && (
                      <>
                        <button onClick={() => navigate(`/upload-cat/${subject._id}`)} className="action-btn-secondary">
                          📝 CAT Marks
                        </button>
                        <button onClick={() => navigate(`/cat-co-mapping/${subject._id}`)} className="action-btn-secondary">
                          📊 CAT CO Map
                        </button>
                        <button onClick={() => navigate(`/sat-co-mapping/${subject._id}`)} className="action-btn-secondary">
                          🎯 SAT CO Map
                        </button>
                        <button onClick={() => navigate(`/upload-sat/${subject._id}`)} className="action-btn-secondary">
                          📊 SAT Marks
                        </button>
                        <button onClick={() => navigate(`/upload-assignment/${subject._id}`)} className="action-btn-secondary">
                          📄 Assignment
                        </button>
                        <button onClick={() => navigate(`/endsem-co-mapping/${subject._id}`)} className="action-btn-secondary">
                          🎓 EndSem CO Map
                        </button>
                        <button onClick={() => navigate(`/upload-endsem/${subject._id}`)} className="action-btn-secondary">
                          📚 EndSem Marks
                        </button>
                      </>
                    )}

                    {(subject.subjectType === "Lab" || subject.subjectType === "TCP") && (
                      <button onClick={() => navigate(`/assessments/${subject._id}`)} className="action-btn-secondary">
                        🧪 Lab/Practical Marks
                      </button>
                    )}

                    <button onClick={() => navigate(`/view-marks/${subject._id}`)} className="action-btn-success">
                      👁️ View All Marks
                    </button>
                    <button onClick={() => navigate(`/co-attainment/${subject._id}`)} className="action-btn-success">
                      📈 CO attainment
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default StaffDashboard;

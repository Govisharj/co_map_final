import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "../styles/Dashboard.css";

function AdminDashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");

  const [subjects, setSubjects] = useState([]);
  const [regulations, setRegulations] = useState([]);
  const [staffEnrollments, setStaffEnrollments] = useState({}); // Map of baseSubjectId -> staff names
  const [stats, setStats] = useState({
    totalSubjects: 0,
    totalStaff: 0,
    totalStudents: 0
  });

  useEffect(() => {
    if (user?.role !== "admin") {
      navigate("/");
      return;
    }
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Fetch base subjects in department
      const subjectsRes = await axios.get(
        `http://localhost:5000/api/base-subjects?department=${user.department}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSubjects(subjectsRes.data);

      // Fetch regulations
      const regsRes = await axios.get("http://localhost:5000/api/regulations/active", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setRegulations(regsRes.data);

      // Fetch staff enrollments
      const staffRes = await axios.get(
        `http://localhost:5000/api/staff-subjects?department=${user.department}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      console.log("📊 Staff enrollments fetched:", staffRes.data);

      // Create a map of baseSubjectId -> grouped staff enrollments
      const enrollmentMap = {};
      staffRes.data.forEach(staffSubject => {
        const baseId = staffSubject.baseSubject._id || staffSubject.baseSubject;
        if (!enrollmentMap[baseId]) {
          enrollmentMap[baseId] = {};
        }
        
        // Group by staff name
        if (!enrollmentMap[baseId][staffSubject.staffName]) {
          enrollmentMap[baseId][staffSubject.staffName] = [];
        }
        
        enrollmentMap[baseId][staffSubject.staffName].push(staffSubject.section);
      });

      console.log("📋 Enrollment map:", enrollmentMap);
      setStaffEnrollments(enrollmentMap);

      // Update stats
      setStats({
        totalSubjects: subjectsRes.data.length,
        totalStaff: new Set(staffRes.data.map(s => s.staffId)).size,
        totalStudents: 0 // TODO: Add API
      });
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  return (
    <div className="dashboard-container">
      <Navbar />
      <div className="dashboard-content">
        <div className="dashboard-header">
          <h2>Admin Dashboard - {user?.department} Department</h2>
          <p>Welcome, {user?.name} (HOD)</p>
        </div>

        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">📚</div>
            <div className="stat-info">
              <h3>{stats.totalSubjects}</h3>
              <p>Total Subjects</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">👨‍🏫</div>
            <div className="stat-info">
              <h3>{stats.totalStaff}</h3>
              <p>Staff Members</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">👥</div>
            <div className="stat-info">
              <h3>{stats.totalStudents}</h3>
              <p>Total Students</p>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="quick-actions">
          <h3>Quick Actions</h3>
          <div className="action-buttons">
            <button onClick={() => navigate("/regulations")} className="action-btn">
              📋 Manage Regulations
            </button>
            <button onClick={() => navigate("/admin-subjects")} className="action-btn">
              📚 Create Subjects
            </button>
            <button onClick={() => navigate("/all-subjects")} className="action-btn">
              📊 View All Subjects
            </button>
            <button onClick={() => navigate("/regulation-question-templates")} className="action-btn">
              📝 Question Templates
            </button>
          </div>
        </div>

        {/* Recent Subjects */}
        <div className="recent-subjects">
          <h3>Recent Subjects in {user?.department}</h3>
          {subjects.length === 0 ? (
            <p className="no-data">No subjects found. Staff members will enroll subjects.</p>
          ) : (
            <div className="subjects-table">
              <table>
                <thead>
                  <tr>
                    <th>Subject Code</th>
                    <th>Subject Name</th>
                    <th>Regulation</th>
                    <th>Semester</th>
                    <th>Threshold</th>
                    <th>Enrolled By</th>
                    <th>Sections</th>
                    <th>CO Results</th>
                  </tr>
                </thead>
                <tbody>
                  {subjects.slice(0, 10).map((subject) => (
                    <tr key={subject._id}>
                      <td>{subject.subjectCode}</td>
                      <td>{subject.subjectName}</td>
                      <td>{subject.regulation}</td>
                      <td>{subject.semester}</td>
                      <td>{subject.threshold}%</td>
                      <td>
                        {staffEnrollments[subject._id] && Object.keys(staffEnrollments[subject._id]).length > 0 ? (
                          <div style={{ fontSize: '0.9em' }}>
                            {Object.keys(staffEnrollments[subject._id]).map((staffName, index) => (
                              <div key={index} style={{ marginBottom: index < Object.keys(staffEnrollments[subject._id]).length - 1 ? '4px' : '0' }}>
                                {staffName}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <span style={{ color: '#999', fontStyle: 'italic' }}>No staff enrolled</span>
                        )}
                      </td>
                      <td>
                        {staffEnrollments[subject._id] && Object.keys(staffEnrollments[subject._id]).length > 0 ? (
                          <div style={{ fontSize: '0.9em' }}>
                            {Object.keys(staffEnrollments[subject._id]).map((staffName, index) => (
                              <div key={index} style={{ marginBottom: index < Object.keys(staffEnrollments[subject._id]).length - 1 ? '4px' : '0' }}>
                                {staffEnrollments[subject._id][staffName].sort().join(', ')}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <span style={{ color: '#999', fontStyle: 'italic' }}>-</span>
                        )}
                      </td>
                      <td>
                        <button 
                          className="view-btn"
                          onClick={() => navigate(`/co-balance/${subject._id}`)}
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
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;

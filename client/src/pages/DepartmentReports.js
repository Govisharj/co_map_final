import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "../styles/Dashboard.css";

function DepartmentReports() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");

  const [stats, setStats] = useState({
    totalSubjects: 0,
    totalStaff: 0,
    totalStudents: 0,
    totalEnrollments: 0,
    subjectsByRegulation: {},
    subjectsByType: {}
  });

  useEffect(() => {
    if (user?.role !== "admin") {
      navigate("/");
      return;
    }
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      // Fetch base subjects
      const subjectsRes = await axios.get(
        `http://localhost:5000/api/base-subjects?department=${user.department}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const subjects = subjectsRes.data;

      // Calculate stats
      const byRegulation = {};
      const byType = {};

      subjects.forEach(subject => {
        // By regulation
        if (!byRegulation[subject.regulation]) {
          byRegulation[subject.regulation] = 0;
        }
        byRegulation[subject.regulation]++;

        // By type
        if (!byType[subject.subjectType]) {
          byType[subject.subjectType] = 0;
        }
        byType[subject.subjectType]++;
      });

      setStats({
        totalSubjects: subjects.length,
        totalStaff: 0, // Will be calculated from staff subjects
        totalStudents: 0, // TODO: Calculate from enrollments
        totalEnrollments: 0, // TODO: Calculate from enrollments
        subjectsByRegulation: byRegulation,
        subjectsByType: byType
      });

    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  return (
    <div className="dashboard-container">
      <Navbar />
      <div className="dashboard-content">
        <div className="dashboard-header">
          <h2>Department Reports - {user?.department}</h2>
          <p>Overview of department statistics and analytics</p>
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
              <p>Active Staff</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">👥</div>
            <div className="stat-info">
              <h3>{stats.totalStudents}</h3>
              <p>Total Students</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">📝</div>
            <div className="stat-info">
              <h3>{stats.totalEnrollments}</h3>
              <p>Total Enrollments</p>
            </div>
          </div>
        </div>

        {/* Subjects by Regulation */}
        <div className="report-section" style={{ background: 'white', padding: '1.5rem', borderRadius: '8px', marginBottom: '2rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>Subjects by Regulation</h3>
          <div className="chart-container">
            {Object.keys(stats.subjectsByRegulation).length === 0 ? (
              <p className="no-data">No data available</p>
            ) : (
              <div style={{ display: 'grid', gap: '1rem' }}>
                {Object.entries(stats.subjectsByRegulation).map(([regulation, count]) => (
                  <div key={regulation} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ minWidth: '100px', fontWeight: '600' }}>{regulation}</div>
                    <div style={{ flex: 1, background: '#f0f0f0', borderRadius: '4px', height: '30px', position: 'relative' }}>
                      <div style={{ 
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        width: `${(count / stats.totalSubjects) * 100}%`,
                        height: '100%',
                        borderRadius: '4px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        fontWeight: '600'
                      }}>
                        {count}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Subjects by Type */}
        <div className="report-section" style={{ background: 'white', padding: '1.5rem', borderRadius: '8px', marginBottom: '2rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>Subjects by Type</h3>
          <div className="chart-container">
            {Object.keys(stats.subjectsByType).length === 0 ? (
              <p className="no-data">No data available</p>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                {Object.entries(stats.subjectsByType).map(([type, count]) => (
                  <div key={type} style={{ 
                    background: '#f8f9fa', 
                    padding: '1.5rem', 
                    borderRadius: '8px',
                    textAlign: 'center',
                    border: '2px solid #667eea'
                  }}>
                    <div style={{ fontSize: '2rem', fontWeight: '700', color: '#667eea' }}>{count}</div>
                    <div style={{ color: '#666', marginTop: '0.5rem' }}>{type}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Info Box */}
        <div className="report-section" style={{ background: 'white', padding: '1.5rem', borderRadius: '8px', marginBottom: '2rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>CO Attainment Status</h3>
          <p>View detailed CO balance and attainment levels for all subjects in the department.</p>
          <button 
            onClick={() => navigate("/all-subjects")} 
            className="action-btn"
            style={{ 
              marginTop: '1rem',
              background: 'linear-gradient(135deg, #4caf50 0%, #2e7d32 100%)',
              color: 'white',
              border: 'none',
              padding: '0.8rem 1.5rem',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: '600'
            }}
          >
            📊 View All CO Results
          </button>
        </div>

        <div className="info-box" style={{ padding: '1.5rem', background: '#e8f4f8', borderRadius: '8px', borderLeft: '4px solid #667eea' }}>
          <h4 style={{ color: '#667eea', marginBottom: '0.5rem' }}>About Reports</h4>
          <ul style={{ margin: '0.5rem 0', paddingLeft: '1.5rem' }}>
            <li>Reports are updated in real-time based on current data</li>
            <li>Student and enrollment statistics will be available once staff uploads data</li>
            <li>Use filters in "View All Subjects" for detailed analysis</li>
            <li>More analytics features coming soon!</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default DepartmentReports;

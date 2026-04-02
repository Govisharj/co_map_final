import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "../styles/Dashboard.css";

function MySubjects() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");

  const [allSubjects, setAllSubjects] = useState([]);
  const [filteredSubjects, setFilteredSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({
    regulation: "",
    subjectCode: "",
    subjectName: "",
    yearLevel: "",
    semester: "",
    section: "",
    academicYear: ""
  });

  useEffect(() => {
    if (user?.role !== "staff") {
      navigate("/");
      return;
    }
    fetchMySubjects();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [filters, allSubjects]);

  const fetchMySubjects = async () => {
    try {
      setLoading(true);
      const res = await axios.get("http://localhost:5000/api/staff-subjects/my-subjects", {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log("📚 Fetched my subjects:", res.data);
      setAllSubjects(res.data);
      setFilteredSubjects(res.data);
    } catch (error) {
      console.error("Error fetching subjects:", error);
      alert("Error fetching subjects. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...allSubjects];

    // Apply each filter
    if (filters.regulation) {
      filtered = filtered.filter(s => 
        s.regulation.toLowerCase().includes(filters.regulation.toLowerCase())
      );
    }

    if (filters.subjectCode) {
      filtered = filtered.filter(s => 
        s.subjectCode.toLowerCase().includes(filters.subjectCode.toLowerCase())
      );
    }

    if (filters.subjectName) {
      filtered = filtered.filter(s => 
        s.subjectName.toLowerCase().includes(filters.subjectName.toLowerCase())
      );
    }

    if (filters.yearLevel) {
      filtered = filtered.filter(s => 
        s.yearLevel.toString() === filters.yearLevel
      );
    }

    if (filters.semester) {
      filtered = filtered.filter(s => 
        s.semester.toString() === filters.semester
      );
    }

    if (filters.section) {
      filtered = filtered.filter(s => 
        s.section.toLowerCase().includes(filters.section.toLowerCase())
      );
    }

    if (filters.academicYear) {
      filtered = filtered.filter(s => 
        s.academicYear.toLowerCase().includes(filters.academicYear.toLowerCase())
      );
    }

    setFilteredSubjects(filtered);
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const clearFilters = () => {
    setFilters({
      regulation: "",
      subjectCode: "",
      subjectName: "",
      yearLevel: "",
      semester: "",
      section: "",
      academicYear: ""
    });
  };

  const getUniqueValues = (field) => {
    const values = allSubjects.map(s => s[field]).filter(v => v);
    return [...new Set(values)].sort();
  };

  if (loading) {
    return (
      <div className="dashboard-container">
        <Navbar />
        <div className="dashboard-content">
          <div className="loading">Loading subjects...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <Navbar />
      <div className="dashboard-content">
        <div className="dashboard-header">
          <h2>My Subjects</h2>
          <p>Filter and manage your enrolled subjects</p>
        </div>

        {/* Filters */}
        <div className="filters-container" style={{ 
          background: '#f8f9fa', 
          padding: '1.5rem', 
          borderRadius: '8px', 
          marginBottom: '2rem',
          border: '1px solid #e9ecef'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ margin: 0, color: '#495057' }}>🔍 Filter Subjects</h3>
            <button 
              onClick={clearFilters}
              style={{
                background: '#6c757d',
                color: 'white',
                border: 'none',
                padding: '0.5rem 1rem',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Clear All
            </button>
          </div>
          
          <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            {/* Regulation Filter */}
            <div className="form-group">
              <label>Regulation</label>
              <select
                name="regulation"
                value={filters.regulation}
                onChange={handleFilterChange}
              >
                <option value="">All Regulations</option>
                {getUniqueValues('regulation').map(reg => (
                  <option key={reg} value={reg}>{reg}</option>
                ))}
              </select>
            </div>

            {/* Academic Year Filter */}
            <div className="form-group">
              <label>Academic Year</label>
              <select
                name="academicYear"
                value={filters.academicYear}
                onChange={handleFilterChange}
              >
                <option value="">All Years</option>
                {getUniqueValues('academicYear').map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>

            {/* Year Level Filter */}
            <div className="form-group">
              <label>Year Level</label>
              <select
                name="yearLevel"
                value={filters.yearLevel}
                onChange={handleFilterChange}
              >
                <option value="">All Levels</option>
                <option value="1">1st Year</option>
                <option value="2">2nd Year</option>
                <option value="3">3rd Year</option>
                <option value="4">4th Year</option>
              </select>
            </div>

            {/* Semester Filter */}
            <div className="form-group">
              <label>Semester</label>
              <select
                name="semester"
                value={filters.semester}
                onChange={handleFilterChange}
              >
                <option value="">All Semesters</option>
                {[1,2,3,4,5,6,7,8].map(sem => (
                  <option key={sem} value={sem}>Semester {sem}</option>
                ))}
              </select>
            </div>

            {/* Subject Code Filter */}
            <div className="form-group">
              <label>Subject Code</label>
              <input
                name="subjectCode"
                placeholder="Search by code..."
                value={filters.subjectCode}
                onChange={handleFilterChange}
              />
            </div>

            {/* Subject Name Filter */}
            <div className="form-group">
              <label>Subject Name</label>
              <input
                name="subjectName"
                placeholder="Search by name..."
                value={filters.subjectName}
                onChange={handleFilterChange}
              />
            </div>

            {/* Section Filter */}
            <div className="form-group">
              <label>Section</label>
              <input
                name="section"
                placeholder="Search by section..."
                value={filters.section}
                onChange={handleFilterChange}
              />
            </div>
          </div>
        </div>

        {/* Results Summary */}
        <div style={{ marginBottom: '1rem', color: '#6c757d' }}>
          Showing {filteredSubjects.length} of {allSubjects.length} subjects
          {filteredSubjects.length !== allSubjects.length && (
            <span style={{ marginLeft: '0.5rem', fontStyle: 'italic' }}>
              (filtered)
            </span>
          )}
        </div>

        {/* Subjects Grid */}
        {filteredSubjects.length === 0 ? (
          <div style={{ 
            textAlign: 'center', 
            padding: '3rem', 
            background: '#f8f9fa', 
            borderRadius: '8px',
            color: '#6c757d'
          }}>
            {allSubjects.length === 0 ? (
              <>
                <h3>No subjects enrolled yet</h3>
                <p>Click "Enroll New Subject" to get started</p>
                <button 
                  onClick={() => navigate("/staff/enroll-subject")}
                  className="action-btn primary"
                  style={{ marginTop: '1rem' }}
                >
                  ➕ Enroll New Subject
                </button>
              </>
            ) : (
              <>
                <h3>No subjects match your filters</h3>
                <p>Try adjusting your search criteria</p>
                <button 
                  onClick={clearFilters}
                  style={{
                    background: '#6c757d',
                    color: 'white',
                    border: 'none',
                    padding: '0.75rem 1.5rem',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    marginTop: '1rem'
                  }}
                >
                  Clear All Filters
                </button>
              </>
            )}
          </div>
        ) : (
          <div className="subjects-grid">
            {filteredSubjects.map((subject) => (
              <div key={subject._id} className="subject-card">
                <h4>{subject.subjectCode} - Section {subject.section}</h4>
                <p className="subject-name">{subject.subjectName}</p>
                <div className="subject-details">
                  <span>📚 {subject.regulation}</span>
                  <span>📅 {subject.academicYear}</span>
                  <span>🎓 Year {subject.yearLevel}, Sem {subject.semester}</span>
                  <span>🎯 {subject.threshold}%</span>
                  <span>👥 {subject.studentCount || 0} students</span>
                </div>
                <div className="subject-actions">
                  <button onClick={() => navigate(`/upload-students/${subject._id}`)} className="action-btn-primary">
                    📋 Upload Students
                  </button>

                  {(subject.subjectType === "Theory" || subject.subjectType === "TCP") && (
                    <>
                      <button onClick={() => navigate(`/cat-co-mapping/${subject._id}`)} className="action-btn-secondary">
                        🎯 CAT CO Map
                      </button>
                      <button onClick={() => navigate(`/upload-cat/${subject._id}`)} className="action-btn-secondary">
                        📊 CAT Marks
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

        {/* Back to Dashboard */}
        <div style={{ marginTop: '2rem', textAlign: 'center' }}>
          <button 
            onClick={() => navigate("/staff-dashboard")}
            className="action-btn"
          >
            ← Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}

export default MySubjects;
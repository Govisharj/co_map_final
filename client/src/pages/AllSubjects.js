import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "../styles/Dashboard.css";

function AllSubjects() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");

  const [subjects, setSubjects] = useState([]);
  const [filteredSubjects, setFilteredSubjects] = useState([]);
  const [staffEnrollments, setStaffEnrollments] = useState({}); // Map of baseSubjectId -> staff names
  const [filters, setFilters] = useState({
    regulation: "",
    semester: "",
    yearLevel: ""
  });

  useEffect(() => {
    if (user?.role !== "admin") {
      navigate("/");
      return;
    }
    fetchSubjects();
  }, []);

  const fetchSubjects = async () => {
    try {
      const res = await axios.get(
        `http://localhost:5000/api/base-subjects?department=${user.department}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSubjects(res.data);
      setFilteredSubjects(res.data);

      // Fetch staff enrollments for all base subjects
      const staffRes = await axios.get(
        `http://localhost:5000/api/staff-subjects?department=${user.department}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Create a map of baseSubjectId -> array of staff names
      const enrollmentMap = {};
      staffRes.data.forEach(staffSubject => {
        const baseId = staffSubject.baseSubject._id || staffSubject.baseSubject;
        if (!enrollmentMap[baseId]) {
          enrollmentMap[baseId] = [];
        }
        enrollmentMap[baseId].push(staffSubject.staffName);
      });

      setStaffEnrollments(enrollmentMap);

    } catch (error) {
      console.error("Error fetching subjects:", error);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    const newFilters = { ...filters, [name]: value };
    setFilters(newFilters);

    // Apply filters
    let filtered = subjects;
    if (newFilters.regulation) {
      filtered = filtered.filter(s => s.regulation === newFilters.regulation);
    }
    if (newFilters.semester) {
      filtered = filtered.filter(s => s.semester === parseInt(newFilters.semester));
    }
    if (newFilters.yearLevel) {
      filtered = filtered.filter(s => s.yearLevel === parseInt(newFilters.yearLevel));
    }
    setFilteredSubjects(filtered);
  };

  const clearFilters = () => {
    setFilters({ regulation: "", semester: "", yearLevel: "" });
    setFilteredSubjects(subjects);
  };

  return (
    <div className="dashboard-container">
      <Navbar />
      <div className="dashboard-content">
        <div className="dashboard-header">
          <h2>All Subjects - {user?.department} Department</h2>
          <p>View and manage all subjects in your department</p>
        </div>

        {/* Filters */}
        <div className="filters-section" style={{ background: 'white', padding: '1.5rem', borderRadius: '8px', marginBottom: '2rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>Filters</h3>
          <div className="form-grid">
            <div className="form-group">
              <label>Regulation</label>
              <select name="regulation" value={filters.regulation} onChange={handleFilterChange}>
                <option value="">All Regulations</option>
                {[...new Set(subjects.map(s => s.regulation))].map(reg => (
                  <option key={reg} value={reg}>{reg}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Semester</label>
              <select name="semester" value={filters.semester} onChange={handleFilterChange}>
                <option value="">All Semesters</option>
                {[1, 2, 3, 4, 5, 6, 7, 8].map(sem => (
                  <option key={sem} value={sem}>Semester {sem}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Year Level</label>
              <select name="yearLevel" value={filters.yearLevel} onChange={handleFilterChange}>
                <option value="">All Years</option>
                {[1, 2, 3, 4].map(year => (
                  <option key={year} value={year}>{year}st/nd/rd/th Year</option>
                ))}
              </select>
            </div>

            <div className="form-group" style={{ display: 'flex', alignItems: 'flex-end' }}>
              <button onClick={clearFilters} className="cancel-btn" style={{ width: '100%' }}>
                Clear Filters
              </button>
            </div>
          </div>
        </div>

        {/* Subjects Table */}
        <div className="subjects-table" style={{ background: 'white', padding: '1.5rem', borderRadius: '8px' }}>
          <h3 style={{ marginBottom: '1rem' }}>
            Subjects ({filteredSubjects.length})
          </h3>
          
          {filteredSubjects.length === 0 ? (
            <p className="no-data">No subjects found. Create subjects or adjust filters.</p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
                    <th style={{ padding: '1rem', textAlign: 'left' }}>Subject Code</th>
                    <th style={{ padding: '1rem', textAlign: 'left' }}>Subject Name</th>
                    <th style={{ padding: '1rem', textAlign: 'left' }}>Regulation</th>
                    <th style={{ padding: '1rem', textAlign: 'center' }}>Semester</th>
                    <th style={{ padding: '1rem', textAlign: 'center' }}>Year</th>
                    <th style={{ padding: '1rem', textAlign: 'center' }}>Credits</th>
                    <th style={{ padding: '1rem', textAlign: 'center' }}>Type</th>
                    <th style={{ padding: '1rem', textAlign: 'center' }}>Threshold</th>
                    <th style={{ padding: '1rem', textAlign: 'left' }}>Enrolled By</th>
                    <th style={{ padding: '1rem', textAlign: 'center' }}>CO Results</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSubjects.map((subject) => (
                    <tr key={subject._id} style={{ borderBottom: '1px solid #dee2e6' }}>
                      <td style={{ padding: '1rem' }}>{subject.subjectCode}</td>
                      <td style={{ padding: '1rem' }}>{subject.subjectName}</td>
                      <td style={{ padding: '1rem' }}>{subject.regulation}</td>
                      <td style={{ padding: '1rem', textAlign: 'center' }}>{subject.semester}</td>
                      <td style={{ padding: '1rem', textAlign: 'center' }}>{subject.yearLevel}</td>
                      <td style={{ padding: '1rem', textAlign: 'center' }}>{subject.credits}</td>
                      <td style={{ padding: '1rem', textAlign: 'center' }}>{subject.subjectType}</td>
                      <td style={{ padding: '1rem', textAlign: 'center' }}>
                        <span style={{ 
                          background: '#667eea', 
                          color: 'white', 
                          padding: '0.25rem 0.75rem', 
                          borderRadius: '12px',
                          fontWeight: '600'
                        }}>
                          {subject.threshold}%
                        </span>
                      </td>
                      <td style={{ padding: '1rem' }}>
                        {staffEnrollments[subject._id] && staffEnrollments[subject._id].length > 0 ? (
                          <div>
                            {[...new Set(staffEnrollments[subject._id])].map((staffName, index) => (
                              <span 
                                key={index}
                                style={{ 
                                  display: 'inline-block',
                                  background: '#e8f4f8', 
                                  color: '#0c5460',
                                  padding: '0.25rem 0.5rem',
                                  borderRadius: '4px',
                                  fontSize: '0.85rem',
                                  margin: '0.25rem',
                                  border: '1px solid #bee5eb'
                                }}
                              >
                                {staffName}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span style={{ color: '#999', fontStyle: 'italic' }}>No staff enrolled</span>
                        )}
                      </td>
                      <td style={{ padding: '1rem', textAlign: 'center' }}>
                        <button 
                          className="view-btn"
                          onClick={() => navigate(`/co-balance/${subject._id}`)}
                          style={{
                            background: '#4caf50',
                            color: 'white',
                            border: 'none',
                            padding: '0.4rem 0.8rem',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '0.85rem'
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

export default AllSubjects;

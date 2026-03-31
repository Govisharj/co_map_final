import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "../styles/Dashboard.css";

function StaffEnrollSubject() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");

  const [regulations, setRegulations] = useState([]);
  const [allBaseSubjects, setAllBaseSubjects] = useState([]);
  const [filteredSubjects, setFilteredSubjects] = useState([]);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    department: "",
    regulation: "",
    academicYear: "",
    yearLevel: "",
    semester: "",
    subjectCode: "",
    subjectName: "",
    section: ""
  });

  useEffect(() => {
    if (user?.role !== "staff") {
      navigate("/");
      return;
    }
    fetchRegulations();
    fetchAllBaseSubjects();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate, user?.role]);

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

  const fetchAllBaseSubjects = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/base-subjects/for-enrollment", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAllBaseSubjects(res.data);
    } catch (error) {
      console.error("Error fetching base subjects:", error);
    }
  };

  // Filter subjects based on department, year level, and semester
  useEffect(() => {
    let filtered = allBaseSubjects;

    if (form.department) {
      filtered = filtered.filter(s => s.department === form.department);
    }

    if (form.regulation) {
      filtered = filtered.filter(s => s.regulation === form.regulation);
    }

    if (form.academicYear) {
      filtered = filtered.filter(s => s.academicYear === form.academicYear);
    }

    if (form.yearLevel) {
      filtered = filtered.filter(s => s.yearLevel === parseInt(form.yearLevel));
    }

    if (form.semester) {
      filtered = filtered.filter(s => s.semester === parseInt(form.semester));
    }

    setFilteredSubjects(filtered);
  }, [form.department, form.regulation, form.academicYear, form.yearLevel, form.semester, allBaseSubjects]);

  // Get available semesters based on year level
  const getAvailableSemesters = () => {
    if (!form.yearLevel) return [];
    const year = parseInt(form.yearLevel);
    return [year * 2 - 1, year * 2]; // 1st year: [1,2], 2nd year: [3,4], etc.
  };

  // Get selected base subject to show available sections
  const getSelectedBaseSubject = () => {
    if (!form.subjectCode && !form.subjectName) return null;
    
    const selectedSubject = filteredSubjects.find(subject => 
      subject.subjectCode === form.subjectCode || 
      subject.subjectName === form.subjectName
    );
    
    console.log("🔍 Selected subject:", selectedSubject);
    console.log("🔍 Available sections:", selectedSubject?.availableSections);
    
    return selectedSubject;
  };

  // Get available sections for selected subject
  const getAvailableSections = () => {
    const selectedSubject = getSelectedBaseSubject();
    const sections = selectedSubject?.availableSections || [];
    console.log("🔍 Returning sections:", sections);
    return sections;
  };

  // Get unique departments from all base subjects
  const getUniqueDepartments = () => {
    const depts = [...new Set(allBaseSubjects.map(s => s.department))];
    
    // If no subjects exist, show default departments
    if (depts.length === 0) {
      return ["CSE", "ECE", "EEE", "MECH", "CIVIL", "IT", "BME", "CHEM"];
    }
    
    return depts.sort();
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    setForm(prev => {
      const updated = { ...prev, [name]: value };

      // Reset semester when year level changes
      if (name === "yearLevel") {
        updated.semester = "";
      }

      // Auto-fill subject name when subject code is entered
      if (name === "subjectCode" && value) {
        const matchingSubject = filteredSubjects.find(
          s => s.subjectCode.toLowerCase() === value.toLowerCase()
        );
        if (matchingSubject) {
          updated.subjectName = matchingSubject.subjectName;
          updated.regulation = matchingSubject.regulation;
          updated.academicYear = matchingSubject.academicYear;
          updated.yearLevel = matchingSubject.yearLevel.toString();
          updated.semester = matchingSubject.semester.toString();
          // Section is NOT auto-filled - staff enters manually
        }
      }

      // Auto-fill subject code when subject name is selected
      if (name === "subjectName" && value) {
        const matchingSubject = filteredSubjects.find(
          s => s.subjectName === value
        );
        if (matchingSubject) {
          updated.subjectCode = matchingSubject.subjectCode;
          // Section is NOT auto-filled - staff enters manually
        }
      }

      return updated;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Find the matching base subject
      const baseSubject = filteredSubjects.find(
        s => s.subjectCode === form.subjectCode && 
             s.department === form.department &&
             s.regulation === form.regulation &&
             s.academicYear === form.academicYear
      );

      if (!baseSubject) {
        alert("Subject not found. Please check your selections.");
        setLoading(false);
        return;
      }

      // Validate section
      if (!form.section || form.section.trim() === '') {
        alert("Please select a section.");
        setLoading(false);
        return;
      }

      // Enroll the subject for the selected section
      try {
        await axios.post(
          "http://localhost:5000/api/staff-subjects/enroll",
          {
            baseSubjectId: baseSubject._id,
            section: form.section.trim().toUpperCase(),
            className: `${form.yearLevel}${getOrdinal(parseInt(form.yearLevel))} Year ${form.department} ${form.section.trim().toUpperCase()}`
          },
          { headers: { Authorization: `Bearer ${token}` } }
        );

        alert("Subject enrolled successfully!");
        navigate("/staff-dashboard");

      } catch (err) {
        const errorMsg = err.response?.data?.message || "Unknown error";
        alert(`Enrollment failed: ${errorMsg}`);
      }

      // ...existing code...

    } catch (error) {
      const errorMsg = error.response?.data?.message || "Error enrolling subject";
      alert(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const getOrdinal = (n) => {
    const s = ["th", "st", "nd", "rd"];
    const v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  };

  return (
    <div className="dashboard-container">
      <Navbar />
      <div className="dashboard-content">
        <div className="dashboard-header">
          <h2>Enroll Subject</h2>
          <p>Select a subject from available base subjects created by admin</p>
        </div>

        <div className="form-container">
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              {/* Department Dropdown */}
              <div className="form-group">
                <label>Department *</label>
                <select
                  name="department"
                  value={form.department}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Department</option>
                  {getUniqueDepartments().map((dept) => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
                <small>You can teach in any department</small>
              </div>

              {/* Regulation */}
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

              {/* Academic Year */}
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

              {/* Year Level */}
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

              {/* Semester (filtered by year level) */}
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

              {/* Subject Code (with auto-fill) */}
              <div className="form-group">
                <label>Subject Code *</label>
                <input
                  name="subjectCode"
                  placeholder="Type or select from dropdown"
                  value={form.subjectCode}
                  onChange={handleChange}
                  list="subjectCodes"
                  required
                />
                <datalist id="subjectCodes">
                  {filteredSubjects.map((subject) => (
                    <option key={subject._id} value={subject.subjectCode}>
                      {subject.subjectCode} - {subject.subjectName}
                    </option>
                  ))}
                </datalist>
                <small>Auto-fills subject name</small>
              </div>

              {/* Subject Name (with auto-fill) */}
              <div className="form-group">
                <label>Subject Name *</label>
                <select
                  name="subjectName"
                  value={form.subjectName}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Subject</option>
                  {filteredSubjects.map((subject) => (
                    <option key={subject._id} value={subject.subjectName}>
                      {subject.subjectCode} - {subject.subjectName}
                    </option>
                  ))}
                </select>
                <small>Auto-fills subject code</small>
              </div>

              {/* Section - Single dropdown like other fields */}
              <div className="form-group">
                <label>Section *</label>
                {getAvailableSections().length > 0 ? (
                  <select
                    name="section"
                    value={form.section}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Section</option>
                    {getAvailableSections().map(section => (
                      <option key={section} value={section}>
                        Section {section}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div>
                    <input
                      name="section"
                      placeholder="Enter section (e.g., A)"
                      value={form.section}
                      onChange={handleChange}
                      required
                    />
                    <small>Select a subject first to see available sections, or enter manually</small>
                  </div>
                )}
              </div>
            </div>

            {/* Available Subjects Info */}
            {form.department && form.regulation && form.academicYear && form.yearLevel && form.semester && (
              <div className="info-box" style={{ marginTop: '1.5rem', padding: '1rem', background: filteredSubjects.length > 0 ? '#e8f4f8' : '#fff3cd', borderRadius: '8px' }}>
                {filteredSubjects.length > 0 ? (
                  <div>
                    <h4 style={{ color: '#0c5460', marginBottom: '0.5rem' }}>
                      📚 {filteredSubjects.length} subject(s) available with current filters
                    </h4>
                    <div style={{ maxHeight: '150px', overflowY: 'auto' }}>
                      {filteredSubjects.map((subject) => (
                        <div key={subject._id} style={{ padding: '0.5rem', borderBottom: '1px solid #bee5eb' }}>
                          <strong>{subject.subjectCode}</strong> - {subject.subjectName} 
                          <span style={{ marginLeft: '1rem', color: '#666' }}>
                            (Sem {subject.semester}, Threshold: {subject.threshold}%, 
                            Sections: {subject.availableSections?.join(', ') || 'A'})
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div>
                    <h4 style={{ color: '#856404', marginBottom: '0.5rem' }}>
                      ⚠️ No subjects available with current filters
                    </h4>
                    <p style={{ color: '#856404', margin: 0 }}>
                      Please check if admin has created subjects for this department, regulation, and semester combination.
                    </p>
                  </div>
                )}
              </div>
            )}

            <div className="form-actions" style={{ marginTop: '2rem' }}>
              <button 
                type="button" 
                onClick={() => navigate("/staff-dashboard")} 
                className="cancel-btn"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="submit-btn"
                disabled={loading || filteredSubjects.length === 0}
              >
                {loading ? "Enrolling..." : "Enroll Subject"}
              </button>
            </div>
          </form>
        </div>

        <div className="info-box" style={{ marginTop: '2rem', padding: '1.5rem', background: '#fff3cd', borderRadius: '8px', borderLeft: '4px solid #ffc107' }}>
          <h4 style={{ color: '#856404', marginBottom: '0.5rem' }}>💡 How to Enroll</h4>
          <ol style={{ margin: '0.5rem 0', paddingLeft: '1.5rem', color: '#856404' }}>
            <li>Select department (you can teach in any department)</li>
            <li>Choose regulation and academic year</li>
            <li>Select year level (semester options will auto-filter)</li>
            <li>Select semester based on year level</li>
            <li>Type subject code OR select subject name (auto-fills each other)</li>
            <li>Enter one section (e.g., A)</li>
            <li>Click "Enroll Subject"</li>
          </ol>
          <div style={{ marginTop: '1rem', padding: '0.75rem', background: '#fff', borderRadius: '4px', border: '1px solid #ffc107' }}>
            <strong>⚠️ Note:</strong> If no subjects appear, ask your admin to create base subjects first in the Admin Dashboard → Create Subjects page.
          </div>
        </div>
      </div>
    </div>
  );
}
export default StaffEnrollSubject;

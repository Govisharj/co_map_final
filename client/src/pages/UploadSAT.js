import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "../styles/UploadStudents.css";

function UploadSAT() {
  const { subjectId } = useParams();
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user"));

  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [subject, setSubject] = useState(null);
  const [coMapping, setCoMapping] = useState(null);
  const [teacherName, setTeacherName] = useState(user?.name || "");
  const [students, setStudents] = useState([]);
  const [satMarks, setSatMarks] = useState([]);
  const [showMarks, setShowMarks] = useState(false);

  useEffect(() => {
    fetchData();
  }, [subjectId]);

  const fetchData = async () => {
    try {
      // Fetch staff subject
      const subjectRes = await axios.get(
        `http://localhost:5000/api/staff-subjects/${subjectId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSubject(subjectRes.data);

      // Fetch enrolled students
      const studentsRes = await axios.get(
        `http://localhost:5000/api/subjects/${subjectId}/students`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setStudents(studentsRes.data);

      // Check if CO mapping exists
      const mappingRes = await axios.get(
        `http://localhost:5000/api/sat-co-mapping/${subjectId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (mappingRes.data.exists) {
        setCoMapping(mappingRes.data.mapping);
      } else {
        setCoMapping(null);
      }

      // Fetch existing SAT marks if any
      fetchSATMarks();

    } catch (error) {
      console.error("Error loading data:", error);
    }
  };

  const fetchSATMarks = async () => {
    try {
      const marksRes = await axios.get(
        `http://localhost:5000/api/sat-marks/${subjectId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      console.log(`🔍 SAT marks fetched:`, marksRes.data.length, 'records');
      if (marksRes.data.length > 0) {
        console.log(`🔍 Sample SAT mark:`, marksRes.data[0]);
      }
      setSatMarks(marksRes.data);
    } catch (error) {
      console.error("Error fetching SAT marks:", error);
      setSatMarks([]);
    }
  };

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleUpload = async () => {
    if (!file) {
      alert("Please select a file first");
      return;
    }

    if (!coMapping) {
      alert("SAT CO mapping not found. Please create CO mapping first.");
      navigate(`/sat-co-mapping/${subjectId}`);
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("teacherName", teacherName);

    setUploading(true);

    try {
      const res = await axios.post(
        `http://localhost:5000/api/upload-sat/${subjectId}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data"
          }
        }
      );

      let message = `SAT Upload Success!\n\n`;
      message += `✅ ${res.data.uploaded} students processed\n`;
      message += `⚠️  ${res.data.skipped} students skipped\n`;
      message += `📊 Total: ${res.data.total} rows\n`;
      
      if (res.data.details && res.data.details.length > 0) {
        message += `\nReasons for skipped:\n`;
        res.data.details.slice(0, 5).forEach(detail => {
          message += `• ${detail}\n`;
        });
      }

      alert(message);
      
      // Refresh the marks data
      fetchSATMarks();
      setFile(null);

    } catch (error) {
      alert(error.response?.data?.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleGenerate = () => {
    if (satMarks.length === 0) {
      alert("No SAT marks found. Please upload marks first.");
      return;
    }
    setShowMarks(true);
  };

  const getStudentMarks = (studentId) => {
    const marks = satMarks.find(mark => mark.studentId._id === studentId || mark.studentId === studentId);
    if (!marks && satMarks.length > 0) {
      console.log(`🔍 Looking for studentId: ${studentId}`);
      console.log(`🔍 Available marks:`, satMarks.slice(0, 3).map(m => ({ 
        studentId: m.studentId, 
        total: m.total 
      })));
    }
    return marks;
  };

  return (
    <div className="upload-container">
      <Navbar />
      <div className="upload-content">
        <div className="upload-card">
          <h2>SAT Marks Dashboard</h2>
          <p>{subject?.subjectCode} - {subject?.subjectName} (Section {subject?.section})</p>
          
          {!coMapping && (
            <div className="warning-box">
              <p>⚠️ SAT CO mapping not found!</p>
              <button 
                onClick={() => navigate(`/sat-co-mapping/${subjectId}`)}
                className="create-mapping-btn"
              >
                Create SAT CO Mapping First
              </button>
            </div>
          )}

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '15px', marginBottom: '20px' }}>
            <div className="form-group" style={{ flex: 1 }}>
              <label>Teacher Name:</label>
              <input
                type="text"
                value={teacherName}
                onChange={(e) => setTeacherName(e.target.value)}
                placeholder="Enter teacher name"
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '15px', marginBottom: '20px' }}>
            <div className="upload-area" style={{ flex: 1 }}>
              <label htmlFor="file-upload" className="upload-label">
                <div className="upload-icon">📁</div>
                <div className="upload-text">
                  {file ? file.name : "Click to select Excel file"}
                </div>
                <div className="upload-hint">
                  SAT marks file (.xlsx, .xls, .csv)
                </div>
              </label>
              <input
                id="file-upload"
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleFileChange}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '15px', marginBottom: '30px' }}>
            <button
              onClick={handleUpload}
              className="upload-btn"
              disabled={!file || uploading || !coMapping}
              style={{ flex: 1 }}
            >
              {uploading ? "Uploading..." : "Upload SAT Marks"}
            </button>
            
            <button
              onClick={handleGenerate}
              className="upload-btn"
              style={{ flex: 1, backgroundColor: '#28a745' }}
            >
              Generate Marks
            </button>
          </div>

          {/* Students List */}
          <div className="students-section">
            <h3>Students List ({students.length} students)</h3>
            
            {students.length === 0 ? (
              <div className="no-students">
                <p>No students enrolled. Please upload students first.</p>
                <button 
                  onClick={() => navigate(`/upload-students/${subjectId}`)}
                  className="upload-btn"
                >
                  Upload Students
                </button>
              </div>
            ) : (
              <div className="students-table-container">
                <table className="students-table">
                  <thead>
                    <tr>
                      <th>S.No</th>
                      <th>Reg No</th>
                      <th>Student Name</th>
                      {showMarks && (
                        <>
                          <th>A1</th>
                          <th>A2</th>
                          <th>A3</th>
                          <th>A4</th>
                          <th>B5</th>
                          <th>B6</th>
                          <th>B7</th>
                          <th>C8A</th>
                          <th>C8B</th>
                          <th>C9A</th>
                          <th>C9B</th>
                          <th>C10A</th>
                          <th>C10B</th>
                          <th>C11A</th>
                          <th>C11B</th>
                          <th>Total</th>
                          <th>Status</th>
                        </>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((enrollment, index) => {
                      const student = enrollment.studentId;
                      const marks = showMarks ? getStudentMarks(student._id) : null;
                      
                      return (
                        <tr key={student._id}>
                          <td>{index + 1}</td>
                          <td>{student.regNo}</td>
                          <td>{student.name}</td>
                          {showMarks && (
                            <>
                              <td>{marks ? (marks.a1 || '-') : '-'}</td>
                              <td>{marks ? (marks.a2 || '-') : '-'}</td>
                              <td>{marks ? (marks.a3 || '-') : '-'}</td>
                              <td>{marks ? (marks.a4 || '-') : '-'}</td>
                              <td>{marks ? (marks.b5 || '-') : '-'}</td>
                              <td>{marks ? (marks.b6 || '-') : '-'}</td>
                              <td>{marks ? (marks.b7 || '-') : '-'}</td>
                              <td>{marks ? (marks.c8a || '-') : '-'}</td>
                              <td>{marks ? (marks.c8b || '-') : '-'}</td>
                              <td>{marks ? (marks.c9a || '-') : '-'}</td>
                              <td>{marks ? (marks.c9b || '-') : '-'}</td>
                              <td>{marks ? (marks.c10a || '-') : '-'}</td>
                              <td>{marks ? (marks.c10b || '-') : '-'}</td>
                              <td>{marks ? (marks.c11a || '-') : '-'}</td>
                              <td>{marks ? (marks.c11b || '-') : '-'}</td>
                              <td>
                                <strong>{marks ? marks.total : '-'}</strong>
                              </td>
                              <td>
                                <span className={`status ${marks ? (marks.total === -1 ? 'absent' : 'present') : 'not-uploaded'}`}>
                                  {marks ? (marks.total === -1 ? 'Absent' : 'Present') : 'Not Uploaded'}
                                </span>
                              </td>
                            </>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Instructions */}
          <div className="instructions">
            <h4>SAT Excel File Format (15 columns):</h4>
            <table className="format-table">
              <thead>
                <tr>
                  <th>Student Name</th>
                  <th>A1</th>
                  <th>A2</th>
                  <th>A3</th>
                  <th>A4</th>
                  <th>B5</th>
                  <th>B6</th>
                  <th>B7</th>
                  <th>C8A</th>
                  <th>C8B</th>
                  <th>C9A</th>
                  <th>C9B</th>
                  <th>C10A</th>
                  <th>C10B</th>
                  <th>C11A</th>
                  <th>C11B</th>
                  <th>TOTAL</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Jeya Sangavi</td>
                  <td>2</td>
                  <td>2</td>
                  <td>1</td>
                  <td>2</td>
                  <td>6</td>
                  <td>5</td>
                  <td>6</td>
                  <td>12</td>
                  <td>0</td>
                  <td>10</td>
                  <td>0</td>
                  <td>12</td>
                  <td>0</td>
                  <td>11</td>
                  <td>0</td>
                  <td>69</td>
                </tr>
                <tr>
                  <td>Kamalesh S (Absent)</td>
                  <td>-1</td>
                  <td>-1</td>
                  <td>-1</td>
                  <td>-1</td>
                  <td>-1</td>
                  <td>-1</td>
                  <td>-1</td>
                  <td>-1</td>
                  <td>-1</td>
                  <td>-1</td>
                  <td>-1</td>
                  <td>-1</td>
                  <td>-1</td>
                  <td>-1</td>
                  <td>-1</td>
                  <td>-1</td>
                </tr>
              </tbody>
            </table>
            
            <div className="important-notes">
              <h4>Important Notes:</h4>
              <ul>
                <li><strong>Part A (A1-A4):</strong> 2 marks each</li>
                <li><strong>Part B (B5-B7):</strong> 6 marks each</li>
                <li><strong>Part C (C8A/C8B, C9A/C9B, C10A/C10B, C11A/C11B):</strong> 12 marks each (Either/Or)</li>
                <li><strong>Total:</strong> 74 marks maximum</li>
                <li>For absent students: All marks = -1, Total = -1</li>
                <li>SAT CO mapping must exist before upload</li>
                <li>Click "Generate Marks" to view uploaded marks</li>
                <li><strong>Excel Format:</strong> Use "Student Name" column (matches enrolled student names)</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default UploadSAT;
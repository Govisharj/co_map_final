import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "../styles/UploadStudents.css";

function UploadCAT() {
  const { subjectId } = useParams();
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user"));

  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [subject, setSubject] = useState(null);
  const [coMapping, setCoMapping] = useState(null);
  const [teacherName, setTeacherName] = useState(user?.name || "");
  const [catNumber, setCatNumber] = useState(1);
  const [students, setStudents] = useState([]);
  const [catMarks, setCatMarks] = useState([]);
  const [showMarks, setShowMarks] = useState(false);

  useEffect(() => {
    fetchData();
  }, [subjectId, catNumber]);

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

      // Check if CO mapping exists for selected CAT
      const mappingRes = await axios.get(
        `http://localhost:5000/api/cat-co-mapping/${subjectId}?catNumber=${catNumber}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (mappingRes.data.exists) {
        setCoMapping(mappingRes.data.mapping);
      } else {
        setCoMapping(null);
      }

      // Fetch existing CAT marks if any
      fetchCATMarks();

    } catch (error) {
      console.error("Error loading data:", error);
    }
  };

  const fetchCATMarks = async () => {
    try {
      const marksRes = await axios.get(
        `http://localhost:5000/api/cat-marks/${subjectId}?catNumber=${catNumber}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      console.log(`🔍 CAT ${catNumber} marks fetched:`, marksRes.data.length, 'records');
      if (marksRes.data.length > 0) {
        console.log(`🔍 Sample CAT mark:`, marksRes.data[0]);
      }
      setCatMarks(marksRes.data);
    } catch (error) {
      console.error("Error fetching CAT marks:", error);
      setCatMarks([]);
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
      alert(`CAT ${catNumber} CO mapping not found. Please create CO mapping first.`);
      navigate(`/cat-co-mapping/${subjectId}`);
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("teacherName", teacherName);
    formData.append("catNumber", catNumber);

    setUploading(true);

    try {
      const res = await axios.post(
        `http://localhost:5000/api/upload-cat-no-auth/${subjectId}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data"
          }
        }
      );

      let message = `CAT ${catNumber} Upload Success!\n\n`;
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
      fetchCATMarks();
      setFile(null);

    } catch (error) {
      alert(error.response?.data?.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleGenerate = () => {
    if (catMarks.length === 0) {
      alert("No CAT marks found. Please upload marks first.");
      return;
    }
    setShowMarks(true);
  };

  const getStudentMarks = (studentId) => {
    const marks = catMarks.find(mark => mark.studentId._id === studentId || mark.studentId === studentId);
    if (!marks && catMarks.length > 0) {
      console.log(`🔍 Looking for studentId: ${studentId}`);
      console.log(`🔍 Available marks:`, catMarks.slice(0, 3).map(m => ({ 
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
          <h2>CAT Marks Dashboard</h2>
          <p>{subject?.subjectCode} - {subject?.subjectName} (Section {subject?.section})</p>
          
          {/* CAT Selection */}
          <div className="form-group">
            <label>Select CAT:</label>
            <select 
              value={catNumber} 
              onChange={(e) => setCatNumber(parseInt(e.target.value))}
              style={{ marginBottom: '20px' }}
            >
              <option value={1}>CAT 1</option>
              <option value={2}>CAT 2</option>
            </select>
          </div>

          {!coMapping && (
            <div className="warning-box">
              <p>⚠️ CAT {catNumber} CO mapping not found!</p>
              <button 
                onClick={() => navigate(`/cat-co-mapping/${subjectId}`)}
                className="create-mapping-btn"
              >
                Create CAT CO Mapping First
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
                  CAT {catNumber} marks file (.xlsx, .xls, .csv)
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
              {uploading ? "Uploading..." : `Upload CAT ${catNumber} Marks`}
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
                          <th>Q1</th>
                          <th>Q2</th>
                          <th>Q3</th>
                          <th>Q4</th>
                          <th>Q5</th>
                          <th>Q6</th>
                          <th>Q7</th>
                          <th>Q8</th>
                          <th>Q9</th>
                          <th>Q10</th>
                          <th>Q11</th>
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
                              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(qNum => (
                                <td key={qNum}>
                                  {marks ? (marks[`q${qNum}`] || '-') : '-'}
                                </td>
                              ))}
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
            <h4>CAT {catNumber} Excel File Format (11 questions):</h4>
            <table className="format-table">
              <thead>
                <tr>
                  <th>Reg_No</th>
                  <th>Student_Name</th>
                  <th>Q1</th>
                  <th>Q2</th>
                  <th>Q3</th>
                  <th>Q4</th>
                  <th>Q5</th>
                  <th>Q6</th>
                  <th>Q7</th>
                  <th>Q8</th>
                  <th>Q9</th>
                  <th>Q10</th>
                  <th>Q11</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>22CS001</td>
                  <td>Rahul Kumar</td>
                  <td>2</td>
                  <td>2</td>
                  <td>1</td>
                  <td>2</td>
                  <td>6</td>
                  <td>5</td>
                  <td>6</td>
                  <td>12</td>
                  <td>10</td>
                  <td>12</td>
                  <td>11</td>
                  <td>69</td>
                </tr>
                <tr>
                  <td>22CS002</td>
                  <td>Sneha Patel (Absent)</td>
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
                <li><strong>Part A (Q1-Q4):</strong> 2 marks each</li>
                <li><strong>Part B (Q5-Q7):</strong> 6 marks each</li>
                <li><strong>Part C (Q8-Q11):</strong> 12 marks each</li>
                <li><strong>Total:</strong> 74 marks maximum</li>
                <li>For absent students: All marks = -1, Total = -1</li>
                <li>CAT {catNumber} CO mapping must exist before upload</li>
                <li>Click "Generate Marks" to view uploaded marks</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default UploadCAT;
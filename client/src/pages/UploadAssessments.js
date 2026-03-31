import React, { useState } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "../styles/UploadStudents.css";

function UploadAssessments() {
  const { subjectId } = useParams();
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [assessmentType, setAssessmentType] = useState("CAT1");
  const [subject, setSubject] = useState(null);
  const [maxMarks, setMaxMarks] = useState(100);

  React.useEffect(() => {
    const fetchSubject = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/staff-subjects/${subjectId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setSubject(res.data);
      } catch (error) {
        console.error("Error fetching subject:", error);
      }
    };
    fetchSubject();
  }, [subjectId, token]);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleUpload = async () => {
    if (!file) {
      alert("Please select a file first");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("assessmentType", assessmentType);
    formData.append("examType", assessmentType); // For lab exams
    formData.append("maxMarks", maxMarks);

    setUploading(true);

    try {
      let endpoint = `http://localhost:5000/api/upload-assessment/${subjectId}`;
      
      if (["CAT1", "CAT2"].includes(assessmentType)) {
        endpoint = `http://localhost:5000/api/upload-cat/${subjectId}`;
      } else if (assessmentType === "LabExperiments") {
        endpoint = `http://localhost:5000/api/upload-experiments/${subjectId}`;
      } else if (["MidModelLab", "ModelLab", "EndSemLab"].includes(assessmentType)) {
        endpoint = `http://localhost:5000/api/upload-lab-exam/${subjectId}`;
      }

      const res = await axios.post(endpoint, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data"
        }
      });

      alert(res.data.message || "Upload successful!");
      navigate("/staff-dashboard");

    } catch (error) {
      alert(error.response?.data?.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const isLabType = subject?.subjectType === "Lab" || subject?.subjectType === "TCP";
  const isTheoryType = subject?.subjectType === "Theory" || subject?.subjectType === "TCP";

  return (
    <div className="upload-container">
      <Navbar />
      <div className="upload-content">
        <div className="upload-card">
          <h2>Upload Marks - {subject?.subjectCode}</h2>
          <p>{subject?.subjectName} ({subject?.subjectType})</p>

          <div className="form-group">
            <label>Assessment Type</label>
            <select value={assessmentType} onChange={(e) => setAssessmentType(e.target.value)}>
              {isTheoryType && (
                <>
                  <option value="CAT1">CAT 1</option>
                  <option value="CAT2">CAT 2</option>
                  <option value="Assignment">Assignment</option>
                  <option value="Attendance">Attendance</option>
                </>
              )}
              {isLabType && (
                <>
                  <option value="LabExperiments">Lab Experiments</option>
                  <option value="MidModelLab">Mid-Model Lab</option>
                  <option value="ModelLab">Model Lab</option>
                  <option value="EndSemLab">End-Semester Lab</option>
                </>
              )}
            </select>
          </div>

          {["MidModelLab", "ModelLab", "EndSemLab"].includes(assessmentType) && (
            <div className="form-group">
              <label>Max Marks</label>
              <input 
                type="number" 
                value={maxMarks} 
                onChange={(e) => setMaxMarks(e.target.value)}
                min="1"
              />
            </div>
          )}

          <div className="upload-area">
            <label htmlFor="file-upload" className="upload-label">
              <div className="upload-icon">📁</div>
              <div className="upload-text">
                {file ? file.name : "Click to select Excel file"}
              </div>
              <div className="upload-hint">
                Supported formats: .xlsx, .xls, .csv
              </div>
            </label>
            <input
              id="file-upload"
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleFileChange}
            />
          </div>

          {file && (
            <div className="file-info">
              ✓ File selected: {file.name} ({(file.size / 1024).toFixed(2)} KB)
            </div>
          )}

          <button
            onClick={handleUpload}
            className="upload-btn"
            disabled={!file || uploading}
          >
            {uploading ? "Uploading..." : "Upload Marks"}
          </button>

          <div className="instructions">
            <h4>Excel File Format:</h4>
            
            {assessmentType === "LabExperiments" ? (
              <>
                <p><strong>Lab Experiments Format:</strong></p>
                <table className="format-table">
                  <thead>
                    <tr>
                      <th>Reg No</th>
                      {Array.from({ length: subject?.numberOfExperiments || 0 }, (_, i) => (
                        <th key={i}>Exp {i + 1}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>22CS001</td>
                      {Array.from({ length: subject?.numberOfExperiments || 0 }, (_, i) => (
                        <td key={i}>10</td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </>
            ) : ["CAT1", "CAT2"].includes(assessmentType) ? (
              <>
                <p><strong>CAT Marks Format (with Attendance):</strong></p>
                <table className="format-table">
                  <thead>
                    <tr>
                      <th>Register Number</th>
                      <th>Marks</th>
                      <th>Attendance</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>22CS001</td>
                      <td>85</td>
                      <td>1</td>
                    </tr>
                    <tr>
                      <td>22CS002</td>
                      <td>-1</td>
                      <td>0</td>
                    </tr>
                  </tbody>
                </table>
                <ul style={{ marginTop: '1rem' }}>
                  <li><strong>Attendance:</strong> 1 = Present, 0 = Absent</li>
                  <li><strong>Marks:</strong> -1 for absent students</li>
                  <li>Absent students will be tracked for SAT eligibility</li>
                </ul>
              </>
            ) : (
              <>
                <p><strong>Standard Format:</strong></p>
                <table className="format-table">
                  <thead>
                    <tr>
                      <th>Register Number</th>
                      <th>Marks</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>22CS001</td>
                      <td>85</td>
                    </tr>
                    <tr>
                      <td>22CS002</td>
                      <td>92</td>
                    </tr>
                  </tbody>
                </table>
              </>
            )}
            
            <p style={{ marginBottom: 0, marginTop: '1rem' }}>
              <strong>Note:</strong> First row should contain column headers
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default UploadAssessments;

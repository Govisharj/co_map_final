import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "../styles/UploadStudents.css";

function UploadAssignment() {
  const { subjectId } = useParams();
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [subject, setSubject] = useState(null);
  const [assignmentNumber, setAssignmentNumber] = useState(1);

  useEffect(() => {
    fetchSubject();
  }, [subjectId]);

  const fetchSubject = async () => {
    try {
      const res = await axios.get(
        `http://localhost:5000/api/staff-subjects/${subjectId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSubject(res.data);
    } catch (error) {
      console.error("Error fetching subject:", error);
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

    const formData = new FormData();
    formData.append("file", file);
    formData.append("assignmentNumber", assignmentNumber);

    setUploading(true);

    try {
      const res = await axios.post(
        `http://localhost:5000/api/upload-assignment/${subjectId}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data"
          }
        }
      );

      let message = `Success!\n\n`;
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
      navigate("/staff-dashboard");

    } catch (error) {
      alert(error.response?.data?.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="upload-container">
      <Navbar />
      <div className="upload-content">
        <div className="upload-card">
          <h2>Upload Assignment Marks</h2>
          <p>{subject?.subjectCode} - {subject?.subjectName}</p>

          <div className="form-group">
            <label>Assignment Number:</label>
            <select 
              value={assignmentNumber} 
              onChange={(e) => setAssignmentNumber(parseInt(e.target.value))}
            >
              <option value={1}>Assignment 1</option>
              <option value={2}>Assignment 2</option>
            </select>
          </div>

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
            {uploading ? "Uploading..." : `Upload Assignment ${assignmentNumber} Marks`}
          </button>

          <div className="instructions">
            <h4>Excel File Format:</h4>
            <table className="format-table">
              <thead>
                <tr>
                  <th>Register Number</th>
                  <th>Student Name</th>
                  <th>Marks</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>22CS001</td>
                  <td>Rahul Kumar</td>
                  <td>85</td>
                </tr>
                <tr>
                  <td>22CS002</td>
                  <td>Sneha Patel</td>
                  <td>92</td>
                </tr>
                <tr>
                  <td>22CS003</td>
                  <td>Amit Shah</td>
                  <td>78</td>
                </tr>
              </tbody>
            </table>
            
            <div className="important-notes">
              <h4>Important Notes:</h4>
              <ul>
                <li><strong>Marks Range:</strong> 0 to 100</li>
                <li>Student must be enrolled in this subject</li>
                <li>Marks outside 0-100 range will be rejected</li>
                <li>If marks already exist, they will be updated</li>
                <li>Column names: "Register Number" or "regNo", "Marks" or "marks"</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default UploadAssignment;

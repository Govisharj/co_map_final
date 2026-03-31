import React, { useState } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "../styles/UploadStudents.css";

function UploadStudents() {
  const { subjectId } = useParams();
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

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

    setUploading(true);

    try {
      const res = await axios.post(
        `http://localhost:5000/api/upload-students/${subjectId}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data"
          }
        }
      );

      let message = `Success!\n\n`;
      message += `✅ ${res.data.enrolled} students enrolled\n`;
      message += `⚠️  ${res.data.skipped} students skipped\n`;
      message += `📊 Total: ${res.data.total} rows processed\n`;
      
      if (res.data.details && res.data.details.length > 0) {
        message += `\nReasons for skipped students:\n`;
        res.data.details.slice(0, 5).forEach(detail => {
          message += `• ${detail}\n`;
        });
      }

      if (res.data.skipped === res.data.total) {
        message += `\n⚠️  All students were skipped!\n`;
        message += `This usually means they are already enrolled in this subject.\n`;
        message += `Check your Excel file format or try a different subject.`;
      }

      alert(message);
      
      // Reset the file input and stay on the same page
      setFile(null);
      
      // Stay on the same page - don't redirect anywhere

    } catch (error) {
      console.error("Upload error:", error);
      
      // Check if it's an authentication error
      if (error.response?.status === 401 || error.response?.status === 403) {
        alert("Session expired. Please login again.");
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
      } else {
        alert(error.response?.data?.message || "Upload failed");
      }
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="upload-container">
      <Navbar />
      <div className="upload-content">
        <div className="upload-card">
          <h2>Upload Student List</h2>
          <p>Upload an Excel file containing student registration numbers and names</p>

          <div className="upload-area">
            <label htmlFor="file-upload" className="upload-label">
              <div className="upload-icon">📁</div>
              <div className="upload-text">
                {file ? file.name : "Click to select Excel file"}
              </div>
              <div className="upload-hint">
                Supported formats: .xlsx, .xls
              </div>
            </label>
            <input
              id="file-upload"
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFileChange}
            />
          </div>

          {file && (
            <div className="file-info">
              ✓ File selected: {file.name} ({(file.size / 1024).toFixed(2)} KB)
            </div>
          )}

          <div style={{ display: 'flex', gap: '15px', marginBottom: '20px' }}>
            <button
              onClick={handleUpload}
              className="upload-btn"
              disabled={!file || uploading}
              style={{ flex: 1 }}
            >
              {uploading ? "Uploading..." : "Upload Students"}
            </button>
            
            <button
              onClick={() => navigate("/my-subjects")}
              className="upload-btn"
              style={{ flex: 1, backgroundColor: '#6c757d' }}
            >
              Back to My Subjects
            </button>
          </div>

          <div className="instructions">
            <h4>Excel File Format Instructions:</h4>
            <ul>
              <li><strong>Registration Number</strong> (Required) - Any of these column names work:
                <br/><small>regNo, Register No, register_no, Registration No, Reg No, Student ID, Roll No</small>
              </li>
              <li><strong>Student Name</strong> (Required) - Any of these column names work:
                <br/><small>name, Name, Student Name, Full Name</small>
              </li>
              <li><strong>department</strong> - Department (Optional)</li>
              <li><strong>regulation</strong> - Regulation Code (Optional)</li>
              <li><strong>yearLevel</strong> or <strong>year</strong> - Year Level 1-4 (Optional)</li>
              <li><strong>email</strong> - Email Address (Optional)</li>
              <li><strong>phone</strong> or <strong>mobile</strong> - Phone Number (Optional)</li>
            </ul>
            <p style={{ marginBottom: 0 }}>
              <strong>Note:</strong> First row should contain column headers. The system is flexible with column names!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default UploadStudents;

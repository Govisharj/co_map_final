import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "../styles/UploadStudents.css";

function UploadEndSem() {

  const { subjectId } = useParams();
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [subject, setSubject] = useState(null);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const [coMapping, setCoMapping] = useState({});
  const [endSemMarks, setEndSemMarks] = useState([]);

  useEffect(() => {
    fetchData();
  }, [subjectId]);

  const fetchData = async () => {
    try {
      // Fetch staff subject details
      const subjectRes = await axios.get(
        `http://localhost:5000/api/staff-subjects/${subjectId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSubject(subjectRes.data);

      const mappingRes = await axios.get(
        `http://localhost:5000/api/endsem-co-mapping/${subjectId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      console.log("EndSem CO Mapping Response:", mappingRes.data);

      if (mappingRes.data.exists && mappingRes.data.mapping) {
        setCoMapping(mappingRes.data.mapping.mapping);
        console.log("✅ EndSem CO Mapping found:", mappingRes.data.mapping.mapping);
      } else {
        setCoMapping(null);
        console.log("❌ EndSem CO Mapping not found - Response:", mappingRes.data);
      }

      const marksRes = await axios.get(
        `http://localhost:5000/api/endsem-marks/${subjectId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setEndSemMarks(marksRes.data);

    } catch (error) {
      console.error("Error fetching data:", error);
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

    if (!coMapping || Object.keys(coMapping || {}).length === 0) {
      alert("CO mapping not found. Please create CO mapping first.");
      navigate(`/endsem-co-mapping/${subjectId}`);
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    setUploading(true);

    try {

      const res = await axios.post(
        `http://localhost:5000/api/upload-endsem/${subjectId}`,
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
      message += `⚠️ ${res.data.absent} students absent\n`;
      message += `⚠️ ${res.data.skipped} students skipped\n`;
      message += `📊 Total: ${res.data.total} rows\n`;

      alert(message);

      setFile(null);

      // Refresh marks data automatically
      fetchData();

    } catch (error) {
      alert(error.response?.data?.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const getMarksArray = (student) => {
    // EndSem structure: Q1-Q5 (partA), Q6-Q10 (partB), Q11-Q20 (partC as individual questions)
    const partCMarks = [];
    
    // For Part C, we expect individual questions Q11-Q20, not pairs
    // If the data structure has pairs, we need to flatten them
    if (student.partC && Array.isArray(student.partC)) {
      student.partC.forEach(q => {
        if (typeof q === 'object' && q.hasOwnProperty('a') && q.hasOwnProperty('b')) {
          // If it's in pair format {a: mark1, b: mark2}, add both
          partCMarks.push(q.a, q.b);
        } else {
          // If it's individual marks, add as is
          partCMarks.push(q);
        }
      });
    }
    
    const allMarks = [
      ...(student.partA || []),
      ...(student.partB || []),
      ...partCMarks
    ];
    
    // Ensure we always have exactly 20 marks (pad with 0 if needed)
    while (allMarks.length < 20) {
      allMarks.push(0);
    }
    
    // Return only first 20 marks
    return allMarks.slice(0, 20);
  };

  return (
    <div className="upload-container">

      <Navbar />

      <div className="upload-content">

        <div className="upload-card">

          <h2>Upload End Semester Marks</h2>
          <p>{subject?.subjectCode} - {subject?.subjectName}</p>

          {(!coMapping || Object.keys(coMapping || {}).length === 0) && (
            <div className="warning-box">
              <p>⚠️ CO mapping not found!</p>
              <button
                onClick={() => navigate(`/endsem-co-mapping/${subjectId}`)}
                className="create-mapping-btn"
              >
                Create CO Mapping First
              </button>
            </div>
          )}

          <div style={{ display: 'flex', gap: '15px', marginBottom: '20px' }}>
            <div className="upload-area" style={{ flex: 1 }}>
              <label htmlFor="file-upload" className="upload-label">
                <div className="upload-icon">📁</div>
                <div className="upload-text">
                  {file ? file.name : "Click to select Excel file"}
                </div>
                <div className="upload-hint">
                  EndSem marks file (.xlsx, .xls, .csv)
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

          {file && (
            <div className="file-info">
              ✓ File selected: {file.name} ({(file.size / 1024).toFixed(2)} KB)
            </div>
          )}

          <button
            onClick={handleUpload}
            className="upload-btn"
            disabled={!file || uploading || (!coMapping || Object.keys(coMapping || {}).length === 0)}
          >
            {uploading ? "Uploading..." : "Upload EndSem Marks"}
          </button>

        </div>


        {/* Professional EndSem Marks Display - Individual Questions */}
        {endSemMarks.length > 0 && (
          <div className="students-section">
            <h3>Students List ({endSemMarks.length} students)</h3>
            
            <div 
              className="students-table-container"
              ref={(el) => {
                if (el) {
                  // Force scroll to start from left
                  el.scrollLeft = 0;
                }
              }}
            >
              <table className="students-table">
                <thead>
                  <tr>
                    <th>S.No</th>
                    <th>Reg No</th>
                    <th>Student Name</th>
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
                    <th>Q12</th>
                    <th>Q13</th>
                    <th>Q14</th>
                    <th>Q15</th>
                    <th>Q16</th>
                    <th>Q17</th>
                    <th>Q18</th>
                    <th>Q19</th>
                    <th>Q20</th>
                    <th>Total</th>
                    <th>Status</th>
                  </tr>
                </thead>
                
                <tbody>
                  {endSemMarks.map((student, index) => {
                    const marks = getMarksArray(student);
                    
                    // Check if student is absent - if total is -1 OR all individual marks are -1
                    const isAbsent = student.total === -1 || marks.every(mark => mark === -1);
                    
                    return (
                      <tr key={student._id}>
                        <td>{index + 1}</td>
                        <td>{student.regNo}</td>
                        <td>{student.name}</td>
                        
                        {/* Exactly 20 question marks Q1-Q20 */}
                        {marks.map((mark, i) => (
                          <td key={`q${i+1}`}>
                            {mark === -1 ? '-' : mark}
                          </td>
                        ))}
                        
                        {/* Total column - show -1 for absent students */}
                        <td>
                          <strong>{isAbsent ? '-' : student.total}</strong>
                        </td>
                        
                        {/* Status column */}
                        <td>
                          <span className={`status ${isAbsent ? 'absent' : 'present'}`}>
                            {isAbsent ? 'Absent' : 'Present'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Professional Instructions */}
        <div className="instructions">
          <h4>EndSem Excel File Format:</h4>
          <ul>
            <li><strong>Part A (Q1-Q5):</strong> 2 marks each (Total: 10 marks)</li>
            <li><strong>Part B (Q6-Q10):</strong> 6 marks each (Total: 30 marks)</li>
            <li><strong>Part C (Q11-Q20):</strong> Either/Or questions - 5 pairs of 12 marks each (Total: 60 marks)</li>
            <li><strong>Maximum Total:</strong> 100 marks</li>
            <li>For absent students: All marks = -1, Total = -1</li>
            <li>EndSem CO mapping must exist before upload</li>
          </ul>
          
          <div style={{ marginTop: '1rem', padding: '1rem', background: '#f8f9fa', borderRadius: '5px' }}>
            <strong>Part C Either/Or Structure:</strong><br/>
            • Q11/Q12 - 12 marks (choose either Q11 OR Q12)<br/>
            • Q13/Q14 - 12 marks (choose either Q13 OR Q14)<br/>
            • Q15/Q16 - 12 marks (choose either Q15 OR Q16)<br/>
            • Q17/Q18 - 12 marks (choose either Q17 OR Q18)<br/>
            • Q19/Q20 - 12 marks (choose either Q19 OR Q20)<br/>
            <br/>
            <strong>Sample Excel Format:</strong><br/>
            Reg_No | Student_Name | Q1 | Q2 | Q3 | Q4 | Q5 | Q6 | Q7 | Q8 | Q9 | Q10 | Q11 | Q12 | Q13 | Q14 | Q15 | Q16 | Q17 | Q18 | Q19 | Q20 | Total<br/>
            22CS001 | Rahul Kumar | 2 | 2 | 2 | 2 | 2 | 6 | 6 | 6 | 6 | 6 | 12 | 0 | 0 | 12 | 12 | 0 | 0 | 12 | 12 | 0 | 98<br/>
            22CS002 | Sneha Patel (Absent) | -1 | -1 | -1 | -1 | -1 | -1 | -1 | -1 | -1 | -1 | -1 | -1 | -1 | -1 | -1 | -1 | -1 | -1 | -1 | -1 | -1
          </div>
        </div>

      </div>

    </div>
  );
}
export default UploadEndSem;
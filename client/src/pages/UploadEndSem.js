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
    return [
      ...student.partA,
      ...student.partB,
      ...student.partC.flatMap(q => [q.a, q.b])
    ];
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
            {uploading ? "Uploading..." : "Upload End Semester Marks"}
          </button>

        </div>


        {/* ===== MARKS TABLE ===== */}

        {endSemMarks.length > 0 && (

          <div className="marks-table-container">

            <h3>Uploaded Marks</h3>

            <table className="marks-table">

              <thead>

                <tr>

                <th rowSpan="2">Reg No</th>
                <th rowSpan="2">Name</th>

                {/* CO Row */}

                {[1,2,3,4,5,6,7,8,9,10].map(q=>(
                <th key={q}>{coMapping[q]}</th>
                ))}

                {[11,12,13,14,15,16,17,18,19,20].map(q=>(
                <th key={q} colSpan="2">{coMapping[q]}</th>
                ))}

                <th rowSpan="2">Total</th>

                </tr>


                <tr>

                {/* Q1–Q10 */}

                {[1,2,3,4,5,6,7,8,9,10].map(q=>(
                <th key={q}>Q{q}</th>
                ))}

                {/* Part C */}

                {[11,12,13,14,15,16,17,18,19,20].map(q=>(
                <React.Fragment key={q}>
                <th>{q}a</th>
                <th>{q}b</th>
                </React.Fragment>
                ))}

                </tr>

                </thead>

              <tbody>

                {endSemMarks.map((student) => {

                  const marks = getMarksArray(student);

                  return (

                    <tr key={student._id}>

                      <td>{student.regNo}</td>
                      <td>{student.name}</td>

                      {marks.map((m, i) => (
                        <td key={i}>{m}</td>
                      ))}

                      <td>{student.total}</td>

                    </tr>

                  );

                })}

              </tbody>

            </table>

          </div>

        )}

      </div>

    </div>
  );
}
export default UploadEndSem;
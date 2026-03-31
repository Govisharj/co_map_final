import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "../styles/ViewMarks.css";

function ViewMarks() {
  const { subjectId } = useParams();
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  
  const [subject, setSubject] = useState(null);
  const [students, setStudents] = useState([]);
  const [assessments, setAssessments] = useState({});
  const [loading, setLoading] = useState(true);
  const [selectedAssessment, setSelectedAssessment] = useState("all");

  useEffect(() => {
    fetchData();
  }, [subjectId]);

  const fetchData = async () => {
    try {
      setLoading(true);

      console.log("\n" + "=".repeat(80));
      console.log("📊 VIEW MARKS - FETCHING DATA");
      console.log("=".repeat(80));
      console.log(`🆔 StaffSubject ID from URL: ${subjectId}`);

      // Fetch staff subject details
      const subjectRes = await axios.get(
        `http://localhost:5000/api/staff-subjects/${subjectId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      console.log(`✅ Fetched subject: ${subjectRes.data.subjectCode} - ${subjectRes.data.subjectName} (Section ${subjectRes.data.section})`);
      setSubject(subjectRes.data);

      // Fetch enrolled students for THIS staff subject
      const studentsRes = await axios.get(
        `http://localhost:5000/api/subjects/${subjectId}/students`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      console.log(`👥 Fetched ${studentsRes.data.length} students for StaffSubject ${subjectId}`);
      if (studentsRes.data.length > 0) {
        console.log(`📋 First 5 students:`);
        studentsRes.data.slice(0, 5).forEach((enrollment, i) => {
          console.log(`   ${i+1}. ${enrollment.studentId.regNo} - ${enrollment.studentId.name}`);
        });
      }
      console.log("=".repeat(80) + "\n");
      
      setStudents(studentsRes.data);

      // Fetch all assessments
      const assessmentsRes = await axios.get(
        `http://localhost:5000/api/assessments/${subjectId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Fetch EndSem marks
      const endSemRes = await axios.get(
        `http://localhost:5000/api/endsem-marks/${subjectId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Fetch SAT marks
      const satRes = await axios.get(
        `http://localhost:5000/api/sat-marks/${subjectId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Fetch CAT 1 marks
      let cat1Res = { data: [] };
      try {
        cat1Res = await axios.get(
          `http://localhost:5000/api/cat-marks/${subjectId}?catNumber=1`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
      } catch (error) {
        console.log("⚠️ No CAT 1 marks found:", error.response?.status);
      }

      // Fetch CAT 2 marks
      let cat2Res = { data: [] };
      try {
        cat2Res = await axios.get(
          `http://localhost:5000/api/cat-marks/${subjectId}?catNumber=2`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
      } catch (error) {
        console.log("⚠️ No CAT 2 marks found:", error.response?.status);
      }

      // Fetch Lab Experiment marks
      let labExpRes = { data: [] };
      try {
        labExpRes = await axios.get(
          `http://localhost:5000/api/lab-experiments/${subjectId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
      } catch (error) {
        console.log("⚠️ No Lab Experiment marks found");
      }

      // Fetch Lab Exam marks
      let labExamsRes = { data: [] };
      try {
        labExamsRes = await axios.get(
          `http://localhost:5000/api/lab-exams/${subjectId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
      } catch (error) {
        console.log("⚠️ No Lab Exam marks found");
      }

      // Fetch Assignment marks
      let assignmentRes = { data: [] };
      try {
        assignmentRes = await axios.get(
          `http://localhost:5000/api/assignment-marks/${subjectId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
      } catch (error) {
        console.log("⚠️ No Assignment marks found");
      }

      // Organize assessments by student and type
      const assessmentMap = {};
      assessmentsRes.data.forEach(assessment => {
        const studentId = assessment.studentId._id;
        if (!assessmentMap[studentId]) {
          assessmentMap[studentId] = {};
        }
        assessmentMap[studentId][assessment.assessmentType] = assessment;
      });

      // Add Lab Experiment marks to assessment map
      labExpRes.data.forEach(result => {
        const studentId = result.studentId._id || result.studentId.toString();
        if (!assessmentMap[studentId]) assessmentMap[studentId] = {};
        assessmentMap[studentId]["LabExperiments"] = {
          marksObtained: result.totalMarks,
          averageMarks: result.averageMarks,
          assessmentType: "LabExperiments"
        };
      });

      // Add Lab Exam marks to assessment map
      labExamsRes.data.forEach(result => {
        const studentId = result.studentId._id || result.studentId.toString();
        if (!assessmentMap[studentId]) assessmentMap[studentId] = {};
        assessmentMap[studentId][result.examType] = {
          marksObtained: result.marks,
          maxMarks: result.maxMarks,
          assessmentType: result.examType
        };
      });

      // Add Assignment marks to assessment map (separate Assignment 1 and Assignment 2)
      assignmentRes.data.forEach(result => {
        const studentId = result.studentId._id || result.studentId.toString();
        if (!assessmentMap[studentId]) assessmentMap[studentId] = {};
        
        const assignmentKey = `Assignment${result.assignmentNumber}`;
        assessmentMap[studentId][assignmentKey] = {
          marksObtained: result.marks,
          assessmentType: assignmentKey
        };
      });

      // Add EndSem marks to assessment map
      endSemRes.data.forEach(result => {
        // Handle both direct ObjectId and populated object structures
        const studentId = result.studentId._id || result.studentId.toString();
        console.log(`🔍 Processing EndSem result for studentId: ${studentId}, total: ${result.total}`);
        if (!assessmentMap[studentId]) {
          assessmentMap[studentId] = {};
        }
        assessmentMap[studentId]["EndSem"] = {
          marksObtained: result.total,
          assessmentType: "EndSem"
        };
      });

      // Add SAT marks to assessment map
      satRes.data.forEach(result => {
        const studentId = result.studentId._id || result.studentId.toString();
        console.log(`🔍 Processing SAT result for studentId: ${studentId}, total: ${result.total}`);
        if (!assessmentMap[studentId]) {
          assessmentMap[studentId] = {};
        }
        assessmentMap[studentId]["SAT"] = {
          marksObtained: result.total,
          assessmentType: "SAT"
        };
      });

      // Add CAT 1 marks to assessment map
      cat1Res.data.forEach(result => {
        const studentId = result.studentId._id || result.studentId.toString();
        console.log(`🔍 Processing CAT 1 result for studentId: ${studentId}, total: ${result.total}`);
        if (!assessmentMap[studentId]) {
          assessmentMap[studentId] = {};
        }
        assessmentMap[studentId]["CAT1"] = {
          marksObtained: result.total,
          assessmentType: "CAT1"
        };
      });

      // Add CAT 2 marks to assessment map
      cat2Res.data.forEach(result => {
        const studentId = result.studentId._id || result.studentId.toString();
        console.log(`🔍 Processing CAT 2 result for studentId: ${studentId}, total: ${result.total}`);
        if (!assessmentMap[studentId]) {
          assessmentMap[studentId] = {};
        }
        assessmentMap[studentId]["CAT2"] = {
          marksObtained: result.total,
          assessmentType: "CAT2"
        };
      });

      console.log(`📊 Assessment map after EndSem:`, Object.keys(assessmentMap).length, 'students');
      console.log(`🔍 Sample assessment map:`, Object.entries(assessmentMap)[0]);

      setAssessments(assessmentMap);
      setLoading(false);

    } catch (error) {
      console.error("Error fetching data:", error);
      setLoading(false);
    }
  };

  const calculateTotal = (studentId) => {
    const studentAssessments = assessments[studentId] || {};
    let total = 0;
    
    // Add all assessment marks
    Object.values(studentAssessments).forEach(assessment => {
      if (assessment.assessmentType !== "Attendance") {
        total += assessment.marksObtained || 0;
      }
    });
    
    return total;
  };

  const getAttendance = (studentId) => {
    const studentAssessments = assessments[studentId] || {};
    const attendance = studentAssessments["Attendance"];
    return attendance ? attendance.attendancePercentage : 0;
  };

  const exportToExcel = () => {
    // Create CSV content
    let csv = "Register No,Name,CAT1,CAT2,SAT,Assignment1,Assignment2,Attendance,EndSem,Total\n";
    
    students.forEach(enrollment => {
      const student = enrollment.studentId;
      const studentId = student._id;
      const studentAssessments = assessments[studentId] || {};
      
      const cat1 = studentAssessments["CAT1"]?.marksObtained || 0;
      const cat2 = studentAssessments["CAT2"]?.marksObtained || 0;
      const sat = studentAssessments["SAT"]?.marksObtained || 0;
      const assignment1 = studentAssessments["Assignment1"]?.marksObtained || 0;
      const assignment2 = studentAssessments["Assignment2"]?.marksObtained || 0;
      const attendance = studentAssessments["Attendance"]?.attendancePercentage || 0;
      const endsem = studentAssessments["EndSem"]?.marksObtained || 0;
      const total = calculateTotal(studentId);
      
      csv += `${student.regNo},${student.name},${cat1},${cat2},${sat},${assignment1},${assignment2},${attendance},${endsem},${total}\n`;
    });

    // Download CSV
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${subject?.subjectCode}_marks.csv`;
    a.click();
  };

  if (loading) {
    return (
      <div className="view-marks-container">
        <Navbar />
        <div className="loading">Loading...</div>
      </div>
    );
  }

  const isLabType = subject?.subjectType === "Lab" || subject?.subjectType === "TCP";
  const isTheoryType = subject?.subjectType === "Theory" || subject?.subjectType === "TCP";

  return (
    <div className="view-marks-container">
      <Navbar />
      <div className="view-marks-content">
        <div className="marks-header">
          <div>
            <h2>{subject?.subjectCode} - {subject?.subjectName}</h2>
            <p>{subject?.regulation} | Semester {subject?.semester} | {subject?.academicYear} | {subject?.subjectType}</p>
          </div>
          <div className="marks-header-actions">
            <button
              type="button"
              onClick={() => navigate(`/co-attainment/${subjectId}`)}
              className="export-btn secondary"
            >
              📈 CO attainment
            </button>
            <button onClick={exportToExcel} className="export-btn">
              📥 Export to Excel
            </button>
          </div>
        </div>

        <div className="filter-section">
          <label>Filter by Assessment:</label>
          <select value={selectedAssessment} onChange={(e) => setSelectedAssessment(e.target.value)}>
            <option value="all">All Assessments</option>
            {isTheoryType && (
              <>
                <option value="CAT1">CAT 1</option>
                <option value="CAT2">CAT 2</option>
                <option value="SAT">SAT</option>
                <option value="Assignment1">Assignment 1</option>
                <option value="Assignment2">Assignment 2</option>
                <option value="EndSem">End Semester</option>
              </>
            )}
            <option value="Attendance">Attendance</option>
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

        <div className="marks-table-container">
          <table className="marks-table">
            <thead>
              <tr>
                <th>S.No</th>
                <th>Register No</th>
                <th>Name</th>
                {isTheoryType && (
                  <>
                    {(selectedAssessment === "all" || selectedAssessment === "CAT1") && <th>CAT 1</th>}
                    {(selectedAssessment === "all" || selectedAssessment === "CAT2") && <th>CAT 2</th>}
                    {(selectedAssessment === "all" || selectedAssessment === "SAT") && <th>SAT</th>}
                    {(selectedAssessment === "all" || selectedAssessment === "Assignment1") && <th>Assignment 1</th>}
                    {(selectedAssessment === "all" || selectedAssessment === "Assignment2") && <th>Assignment 2</th>}
                  </>
                )}
                {(selectedAssessment === "all" || selectedAssessment === "Attendance") && <th>Attendance %</th>}
                {isTheoryType && (selectedAssessment === "all" || selectedAssessment === "EndSem") && <th>End Sem</th>}
                {isLabType && (
                  <>
                    {(selectedAssessment === "all" || selectedAssessment === "LabExperiments") && <th>Lab Avg</th>}
                    {(selectedAssessment === "all" || selectedAssessment === "MidModelLab") && <th>Mid-Model Lab</th>}
                    {(selectedAssessment === "all" || selectedAssessment === "ModelLab") && <th>Model Lab</th>}
                    {(selectedAssessment === "all" || selectedAssessment === "EndSemLab") && <th>EndSem Lab</th>}
                  </>
                )}
                {selectedAssessment === "all" && <th>Total</th>}
              </tr>
            </thead>
            <tbody>
              {students.length === 0 ? (
                <tr>
                  <td colSpan="15" style={{ textAlign: 'center', padding: '2rem' }}>
                    No students enrolled yet
                  </td>
                </tr>
              ) : (
                students.map((enrollment, index) => {
                  const student = enrollment.studentId;
                  const studentId = student._id;
                  const studentAssessments = assessments[studentId] || {};

                  return (
                    <tr key={studentId}>
                      <td>{index + 1}</td>
                      <td>{student.regNo}</td>
                      <td>{student.name}</td>
                      {isTheoryType && (
                        <>
                          {(selectedAssessment === "all" || selectedAssessment === "CAT1") && (
                            <td>{studentAssessments["CAT1"]?.marksObtained ?? "-"}</td>
                          )}
                          {(selectedAssessment === "all" || selectedAssessment === "CAT2") && (
                            <td>{studentAssessments["CAT2"]?.marksObtained ?? "-"}</td>
                          )}
                          {(selectedAssessment === "all" || selectedAssessment === "SAT") && (
                            <td>{studentAssessments["SAT"]?.marksObtained ?? "-"}</td>
                          )}
                          {(selectedAssessment === "all" || selectedAssessment === "Assignment1") && (
                            <td>{studentAssessments["Assignment1"]?.marksObtained ?? "-"}</td>
                          )}
                          {(selectedAssessment === "all" || selectedAssessment === "Assignment2") && (
                            <td>{studentAssessments["Assignment2"]?.marksObtained ?? "-"}</td>
                          )}
                        </>
                      )}
                      {(selectedAssessment === "all" || selectedAssessment === "Attendance") && (
                        <td>{getAttendance(studentId) || "-"}%</td>
                      )}
                      {isTheoryType && (selectedAssessment === "all" || selectedAssessment === "EndSem") && (
                        <td>{studentAssessments["EndSem"]?.marksObtained ?? "-"}</td>
                      )}
                      {isLabType && (
                        <>
                          {(selectedAssessment === "all" || selectedAssessment === "LabExperiments") && (
                            <td>{studentAssessments["LabExperiments"]?.averageMarks?.toFixed(2) ?? "-"}</td>
                          )}
                          {(selectedAssessment === "all" || selectedAssessment === "MidModelLab") && (
                            <td>{studentAssessments["MidModelLab"]?.marksObtained ?? "-"}</td>
                          )}
                          {(selectedAssessment === "all" || selectedAssessment === "ModelLab") && (
                            <td>{studentAssessments["ModelLab"]?.marksObtained ?? "-"}</td>
                          )}
                          {(selectedAssessment === "all" || selectedAssessment === "EndSemLab") && (
                            <td>{studentAssessments["EndSemLab"]?.marksObtained ?? "-"}</td>
                          )}
                        </>
                      )}
                      {selectedAssessment === "all" && (
                        <td><strong>{calculateTotal(studentId)}</strong></td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="marks-summary">
          <h3>Summary</h3>
          <div className="summary-cards">
            <div className="summary-card">
              <div className="summary-label">Total Students</div>
              <div className="summary-value">{students.length}</div>
            </div>
            <div className="summary-card">
              <div className="summary-label">Threshold</div>
              <div className="summary-value">{subject?.threshold}%</div>
            </div>
            <div className="summary-card">
              <div className="summary-label">Assessments Uploaded</div>
              <div className="summary-value">
                {Object.keys(assessments).length > 0 ? "✓" : "✗"}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ViewMarks;

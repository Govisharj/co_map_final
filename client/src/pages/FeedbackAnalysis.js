import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "../styles/Dashboard.css";

function FeedbackAnalysis() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");

  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState("");
  const [feedbackFile, setFeedbackFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [analysisResults, setAnalysisResults] = useState(null);
  const [feedbackHistory, setFeedbackHistory] = useState([]);


  useEffect(() => {
    if (user?.role !== "admin") {
      navigate("/");
      return;
    }
    fetchSubjects();
    fetchFeedbackHistory();
  }, []);

  const fetchSubjects = async () => {
    try {
      const response = await axios.get(
        `http://localhost:5000/api/base-subjects?department=${user.department}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSubjects(response.data);
    } catch (error) {
      console.error("Error fetching subjects:", error);
    }
  };



  const fetchFeedbackHistory = async () => {
    try {
      const response = await axios.get(
        `http://localhost:5000/api/feedback-analysis/history?department=${user.department}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setFeedbackHistory(response.data);
    } catch (error) {
      console.error("Error fetching feedback history:", error);
    }
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file && file.type === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet") {
      setFeedbackFile(file);
    } else {
      alert("Please upload a valid Excel file (.xlsx)");
    }
  };

  const uploadFeedback = async () => {
    if (!feedbackFile || !selectedSubject) {
      alert("Please select a subject and upload an Excel file");
      return;
    }

    console.log("🚀 Starting feedback upload...");
    console.log("📁 File:", feedbackFile.name, feedbackFile.size, "bytes");
    console.log("📋 Subject ID:", selectedSubject);

    setUploading(true);
    const formData = new FormData();
    formData.append("feedbackFile", feedbackFile);
    formData.append("subjectId", selectedSubject);
    formData.append("department", user.department);

    try {
      console.log("📤 Sending request to:", "http://localhost:5000/api/feedback-analysis/upload");
      
      const response = await axios.post(
        "http://localhost:5000/api/feedback-analysis/upload",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      console.log("✅ Upload successful:", response.data);
      setAnalysisResults(response.data.analysis);
      fetchFeedbackHistory();
      alert("Feedback uploaded and analyzed successfully!");
    } catch (error) {
      console.error("❌ Upload error:", error);
      console.error("❌ Error response:", error.response?.data);
      console.error("❌ Error status:", error.response?.status);
      
      const errorMessage = error.response?.data?.message || error.message || "Unknown error occurred";
      alert(`Error uploading feedback: ${errorMessage}`);
    } finally {
      setUploading(false);
    }
  };

  const downloadTemplate = () => {
    // Create a sample Excel template
    const csvContent = `Student_ID,Subject_Code,Topic_Name,Difficulty_Rating,Understanding_Rating,Interest_Rating,Time_Spent_Hours,Feedback_Text,Semester,Academic_Year
ST001,CS101,Data Structures,4,3,4,15,Arrays are confusing,3,2023-24
ST002,CS101,Algorithms,5,2,3,20,Need more examples,3,2023-24
ST003,CS101,Object Oriented Programming,3,4,5,12,Very interesting topic,3,2023-24`;

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'feedback_template.csv';
    a.click();
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'high': return '#ff4444';
      case 'medium': return '#ffaa00';
      case 'low': return '#44ff44';
      default: return '#666';
    }
  };

  return (
    <div className="dashboard-container">
      <Navbar />
      <div className="dashboard-content">
        <div className="dashboard-header">
          <h2>Smart Curriculum Feedback Analysis</h2>
          <p>AI-powered insights for curriculum improvement</p>
        </div>

        {/* Upload Section */}
        <div className="feedback-upload-section" style={{ 
          background: 'white', 
          padding: '2rem', 
          borderRadius: '8px', 
          marginBottom: '2rem',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
          <h3>Upload Student Feedback</h3>
          
          <div style={{ marginBottom: '1rem' }}>
            <label>Select Subject:</label>
            <select 
              value={selectedSubject} 
              onChange={(e) => setSelectedSubject(e.target.value)}
              style={{ 
                width: '100%', 
                padding: '0.5rem', 
                marginTop: '0.5rem',
                border: '1px solid #ddd',
                borderRadius: '4px'
              }}
            >
              <option value="">Choose a subject...</option>
              {subjects.map(subject => (
                <option key={subject._id} value={subject._id}>
                  {subject.subjectCode} - {subject.subjectName}
                </option>
              ))}
            </select>
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label>Upload Excel File:</label>
            <input
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFileUpload}
              style={{ 
                width: '100%', 
                padding: '0.5rem', 
                marginTop: '0.5rem',
                border: '1px solid #ddd',
                borderRadius: '4px'
              }}
            />
          </div>

          <div style={{ display: 'flex', gap: '1rem' }}>
            <button
              onClick={downloadTemplate}
              style={{
                background: '#2196f3',
                color: 'white',
                border: 'none',
                padding: '0.75rem 1.5rem',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              📥 Download Template
            </button>
            
            <button
              onClick={uploadFeedback}
              disabled={uploading}
              style={{
                background: uploading ? '#ccc' : '#4caf50',
                color: 'white',
                border: 'none',
                padding: '0.75rem 1.5rem',
                borderRadius: '4px',
                cursor: uploading ? 'not-allowed' : 'pointer'
              }}
            >
              {uploading ? '🔄 Analyzing...' : '🚀 Upload & Analyze'}
            </button>
          </div>
        </div>

        {/* Analysis Results */}
        {analysisResults && (
          <div className="analysis-results" style={{ 
            background: 'white', 
            padding: '2rem', 
            borderRadius: '8px', 
            marginBottom: '2rem',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
          }}>
            <h3>🤖 AI Analysis Results</h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1rem' }}>
              {analysisResults.recommendations?.map((rec, index) => (
                <div key={index} style={{
                  border: `2px solid ${getSeverityColor(rec.severity)}`,
                  borderRadius: '8px',
                  padding: '1.5rem',
                  background: '#f9f9f9'
                }}>
                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    marginBottom: '1rem',
                    color: getSeverityColor(rec.severity),
                    fontWeight: 'bold'
                  }}>
                    {rec.severity === 'high' && '🚨'}
                    {rec.severity === 'medium' && '⚠️'}
                    {rec.severity === 'low' && '💡'}
                    <span style={{ marginLeft: '0.5rem', textTransform: 'uppercase', fontSize: '0.9rem' }}>
                      {rec.severity} Priority
                    </span>
                  </div>
                  <h4 style={{ margin: '0 0 1rem 0', color: '#333' }}>{rec.topic}</h4>
                  <div style={{ marginBottom: '0.75rem' }}>
                    <strong style={{ color: '#d32f2f' }}>Issue:</strong> 
                    <p style={{ margin: '0.25rem 0', fontSize: '0.95rem', lineHeight: '1.4' }}>{rec.issue}</p>
                  </div>
                  <div style={{ marginBottom: '0.75rem' }}>
                    <strong style={{ color: '#1976d2' }}>Recommendation:</strong> 
                    <p style={{ margin: '0.25rem 0', fontSize: '0.95rem', lineHeight: '1.4' }}>{rec.recommendation}</p>
                  </div>
                  <div style={{ marginBottom: '0.75rem' }}>
                    <strong style={{ color: '#f57c00' }}>Impact:</strong> 
                    <p style={{ margin: '0.25rem 0', fontSize: '0.95rem', lineHeight: '1.4' }}>{rec.impact}</p>
                  </div>
                  {rec.metrics && (
                    <div style={{ fontSize: '0.85em', color: '#666', marginBottom: '0.75rem', background: '#f0f0f0', padding: '0.5rem', borderRadius: '4px' }}>
                      <strong>📊 Metrics:</strong> {rec.metrics}
                    </div>
                  )}
                  {rec.actionItems && rec.actionItems.length > 0 && (
                    <div style={{ marginTop: '1rem' }}>
                      <strong style={{ color: '#388e3c', fontSize: '0.9rem' }}>🎯 Action Items:</strong>
                      <ul style={{ margin: '0.5rem 0', paddingLeft: '1.2rem', fontSize: '0.85rem' }}>
                        {rec.actionItems.map((item, i) => (
                          <li key={i} style={{ marginBottom: '0.25rem', lineHeight: '1.3' }}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {analysisResults.summary && (
              <div style={{ 
                marginTop: '2rem', 
                padding: '1.5rem', 
                background: '#e3f2fd', 
                borderRadius: '8px',
                border: '1px solid #2196f3'
              }}>
                <h4 style={{ margin: '0 0 1rem 0', color: '#1565c0' }}>📊 Executive Summary</h4>
                <p style={{ margin: 0, lineHeight: '1.5', fontSize: '1rem' }}>{analysisResults.summary}</p>
                {analysisResults.analysisMetadata && (
                  <div style={{ 
                    marginTop: '1rem', 
                    padding: '1rem', 
                    background: 'rgba(255,255,255,0.7)', 
                    borderRadius: '4px',
                    fontSize: '0.85rem',
                    color: '#666'
                  }}>
                    <strong>Analysis Details:</strong> {analysisResults.analysisMetadata.modelVersion} | 
                    Confidence: {analysisResults.analysisMetadata.confidenceLevel} | 
                    Data Quality: {analysisResults.analysisMetadata.dataQuality} | 
                    Generated: {new Date(analysisResults.analysisMetadata.analysisDate).toLocaleString()}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Feedback History */}
        <div className="feedback-history" style={{ 
          background: 'white', 
          padding: '2rem', 
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
          <h3>📈 Feedback Analysis History</h3>
          
          {feedbackHistory.length === 0 ? (
            <p>No feedback analysis history found.</p>
          ) : (
            <div className="history-table">
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f5f5f5' }}>
                    <th style={{ padding: '1rem', textAlign: 'left', border: '1px solid #ddd' }}>Date</th>
                    <th style={{ padding: '1rem', textAlign: 'left', border: '1px solid #ddd' }}>Subject</th>
                    <th style={{ padding: '1rem', textAlign: 'left', border: '1px solid #ddd' }}>Regulation</th>
                    <th style={{ padding: '1rem', textAlign: 'left', border: '1px solid #ddd' }}>Students</th>
                    <th style={{ padding: '1rem', textAlign: 'left', border: '1px solid #ddd' }}>Issues Found</th>
                    <th style={{ padding: '1rem', textAlign: 'left', border: '1px solid #ddd' }}>Priority Breakdown</th>
                    <th style={{ padding: '1rem', textAlign: 'left', border: '1px solid #ddd' }}>Key Recommendations</th>
                    <th style={{ padding: '1rem', textAlign: 'left', border: '1px solid #ddd' }}>Uploaded By</th>
                    <th style={{ padding: '1rem', textAlign: 'left', border: '1px solid #ddd' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {feedbackHistory.map((history, index) => (
                    <tr key={index}>
                      <td style={{ padding: '1rem', border: '1px solid #ddd' }}>
                        {new Date(history.createdAt).toLocaleDateString()}
                      </td>
                      <td style={{ padding: '1rem', border: '1px solid #ddd' }}>
                        {history.subjectCode} - {history.subjectName}
                      </td>
                      <td style={{ padding: '1rem', border: '1px solid #ddd', fontWeight: 'bold', color: '#1976d2' }}>
                        {history.regulation}
                      </td>
                      <td style={{ padding: '1rem', border: '1px solid #ddd' }}>
                        {history.studentCount}
                      </td>
                      <td style={{ padding: '1rem', border: '1px solid #ddd' }}>
                        {history.issuesCount}
                      </td>
                      <td style={{ padding: '1rem', border: '1px solid #ddd' }}>
                        <div style={{ fontSize: '0.85rem' }}>
                          {history.highPriorityIssues > 0 && (
                            <span style={{ color: '#ff4444', fontWeight: 'bold' }}>
                              🚨 {history.highPriorityIssues} High
                            </span>
                          )}
                          {history.highPriorityIssues > 0 && history.mediumPriorityIssues > 0 && <br />}
                          {history.mediumPriorityIssues > 0 && (
                            <span style={{ color: '#ffaa00', fontWeight: 'bold' }}>
                              ⚠️ {history.mediumPriorityIssues} Medium
                            </span>
                          )}
                          {(history.highPriorityIssues > 0 || history.mediumPriorityIssues > 0) && history.positiveInsights > 0 && <br />}
                          {history.positiveInsights > 0 && (
                            <span style={{ color: '#44ff44', fontWeight: 'bold' }}>
                              💡 {history.positiveInsights} Positive
                            </span>
                          )}
                        </div>
                      </td>
                      <td style={{ padding: '1rem', border: '1px solid #ddd', fontSize: '0.8rem', maxWidth: '200px' }}>
                        {history.summarizedRecommendations ? (
                          <div>
                            {history.summarizedRecommendations.critical !== 'None' && (
                              <div style={{ color: '#ff4444', marginBottom: '0.25rem' }}>
                                <strong>🚨 Critical:</strong> {history.summarizedRecommendations.critical}
                              </div>
                            )}
                            {history.summarizedRecommendations.improvements !== 'None' && (
                              <div style={{ color: '#ffaa00', marginBottom: '0.25rem' }}>
                                <strong>⚠️ Improve:</strong> {history.summarizedRecommendations.improvements}
                              </div>
                            )}
                            {history.summarizedRecommendations.strengths !== 'None' && (
                              <div style={{ color: '#44ff44' }}>
                                <strong>💡 Expand:</strong> {history.summarizedRecommendations.strengths}
                              </div>
                            )}
                          </div>
                        ) : (
                          <span style={{ color: '#999', fontStyle: 'italic' }}>No summary available</span>
                        )}
                      </td>
                      <td style={{ padding: '1rem', border: '1px solid #ddd', fontSize: '0.9rem' }}>
                        {history.uploadedBy}
                      </td>
                      <td style={{ padding: '1rem', border: '1px solid #ddd' }}>
                        <span style={{ 
                          padding: '0.25rem 0.5rem', 
                          borderRadius: '4px', 
                          background: history.status === 'completed' ? '#4caf50' : '#ff9800',
                          color: 'white',
                          fontSize: '0.8rem'
                        }}>
                          {history.status}
                        </span>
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

export default FeedbackAnalysis;
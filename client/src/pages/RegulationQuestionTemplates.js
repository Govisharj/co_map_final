import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import "../styles/RegulationQuestionTemplates.css";
import { normalizeTemplate } from '../utils/regulationQuestionTemplate';

const API_URL = "http://localhost:5000/api";

function formatExamTypeLabel(et) {
  if (et === "ENDSEM") return "End Semester";
  if (et === "CAT") return "CAT / SAT (shared)";
  return et;
}

const emptyQuestion = () => ({ number: '', maxMark: '', type: 'direct' });
const emptyEitherOrQuestion = () => ({ 
  numberA: '', 
  numberB: '', 
  maxMark: '', 
  type: 'either_or' 
});

const defaultParts = () => [
  { 
    label: 'Part A', 
    questionType: 'direct',
    numQuestions: 4,
    maxMarks: 2,
    startingNumber: 1
  }
];

function RegulationQuestionTemplates() {
  const [templates, setTemplates] = useState([]);
  const [regulationsList, setRegulationsList] = useState([]);
  
  // Wizard state
  const [currentStep, setCurrentStep] = useState(1);
  const [createMethod, setCreateMethod] = useState(''); // 'manual' or 'upload'
  const [showManualForm, setShowManualForm] = useState(false);
  
  // Form data
  const [regulation, setRegulation] = useState('');
  const [examType, setExamType] = useState('');
  const [numParts, setNumParts] = useState(1);
  const [parts, setParts] = useState(defaultParts);
  const [editingId, setEditingId] = useState(null);
  
  // File upload
  const [uploadFile, setUploadFile] = useState(null);
  
  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const token = localStorage.getItem("token");

  useEffect(() => {
    console.log('🔧 Component mounted, fetching data...');
    console.log('🔑 Token exists:', !!token);
    fetchTemplates();
    fetchRegulations();
  }, []);

  const fetchRegulations = async () => {
    try {
      console.log('📋 Fetching regulations...');
      const res = await axios.get(`${API_URL}/regulations`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('✅ Regulations fetched:', res.data?.length || 0);
      setRegulationsList(res.data || []);
    } catch (err) {
      console.error("❌ Failed to fetch regulations:", err);
    }
  };

  const fetchTemplates = async () => {
    setLoading(true);
    try {
      console.log('📋 Fetching templates...');
      const res = await axios.get(`${API_URL}/regulation-question-templates`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('✅ Templates fetched:', res.data?.length || 0);
      setTemplates(res.data);
    } catch (err) {
      console.error("❌ Failed to fetch templates:", err);
      setError(err.response?.data?.message || 'Failed to fetch templates');
    }
    setLoading(false);
  };

  const resetForm = () => {
    setCurrentStep(1);
    setCreateMethod('');
    setShowManualForm(false);
    setEditingId(null);
    setRegulation('');
    setExamType('');
    setNumParts(1);
    setParts(defaultParts());
    setUploadFile(null);
    setError('');
    setShowCreateForm(false);
  };

  const handleMethodSelect = (method) => {
    setCreateMethod(method);
    if (method === 'manual') {
      setShowManualForm(true);
    } else {
      setCurrentStep(2); // Go to upload flow
    }
  };

  const handleNextStep = () => {
    if (currentStep === 1 && !createMethod) {
      setError('Please select a creation method');
      return;
    }
    if (currentStep === 2 && !regulation) {
      setError('Please select a regulation');
      return;
    }
    if (currentStep === 3 && !examType) {
      setError('Please select an exam type');
      return;
    }
    if (currentStep === 4 && createMethod === 'manual' && (!numParts || numParts < 1)) {
      setError('Please specify number of parts');
      return;
    }
    
    setError('');
    
    if (currentStep === 4 && createMethod === 'manual') {
      // Initialize parts based on numParts
      const newParts = [];
      for (let i = 0; i < numParts; i++) {
        const letter = String.fromCharCode(65 + i);
        newParts.push({
          label: `Part ${letter}`,
          questions: [emptyQuestion()],
          questionType: 'direct'
        });
      }
      setParts(newParts);
    }
    
    setCurrentStep(currentStep + 1);
  };

  const handlePrevStep = () => {
    setError('');
    setCurrentStep(currentStep - 1);
  };

  const handlePartTypeChange = (partIdx, type) => {
    const next = [...parts];
    next[partIdx] = { ...next[partIdx], questionType: type };
    setParts(next);
  };

  const handlePartQuestionsCountChange = (partIdx, count) => {
    const next = [...parts];
    next[partIdx] = { ...next[partIdx], numQuestions: count };
    setParts(next);
  };

  const handlePartMaxMarksChange = (partIdx, marks) => {
    const next = [...parts];
    next[partIdx] = { ...next[partIdx], maxMarks: parseInt(marks) || '' };
    setParts(next);
  };

  const handlePartStartingNumberChange = (partIdx, startNum) => {
    const next = [...parts];
    next[partIdx] = { ...next[partIdx], startingNumber: startNum };
    setParts(next);
  };

  const generateQuestionPreview = (part, partIdx) => {
    if (!part.numQuestions || !part.startingNumber || !part.maxMarks) {
      return <p className="preview-placeholder">Fill in the fields above to see preview</p>;
    }

    const questions = [];
    let currentNum = part.startingNumber;

    for (let i = 0; i < part.numQuestions; i++) {
      if (part.questionType === 'either_or') {
        questions.push(
          <div key={i} className="preview-question">
            <span className="question-preview">Q{currentNum}/Q{currentNum + 1}</span>
            <span className="marks-preview">({part.maxMarks} marks each)</span>
          </div>
        );
        currentNum += 2; // Skip 2 numbers for either/or
      } else {
        questions.push(
          <div key={i} className="preview-question">
            <span className="question-preview">Q{currentNum}</span>
            <span className="marks-preview">({part.maxMarks} marks)</span>
          </div>
        );
        currentNum += 1;
      }
    }

    return <div className="questions-preview-list">{questions}</div>;
  };

  const handleFileUpload = async (e) => {
    console.log('🔥 handleFileUpload called!');
    
    if (e) {
      e.preventDefault();
      console.log('✅ preventDefault called for file upload');
    }
    
    console.log('📊 Upload state:', {
      regulation,
      examType,
      uploadFile: uploadFile ? uploadFile.name : null,
      loading,
      token: !!token
    });
    
    if (loading) {
      console.log('⚠️ Already loading, skipping...');
      return;
    }
    
    // Validation
    if (!regulation) {
      console.log('❌ No regulation selected');
      setError('Please select a regulation');
      alert('Please select a regulation');
      return;
    }

    if (!examType) {
      console.log('❌ No exam type selected');
      setError('Please select an exam type');
      alert('Please select an exam type');
      return;
    }

    if (!uploadFile) {
      console.log('❌ No file selected');
      setError('Please select a file to upload');
      alert('Please select a file to upload');
      return;
    }

    console.log('✅ All validations passed, starting upload...');
    setLoading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('file', uploadFile);
      formData.append('regulation', regulation);
      formData.append('examType', examType);

      console.log('📤 FormData created:');
      console.log('  - file:', uploadFile.name, uploadFile.size, 'bytes');
      console.log('  - regulation:', regulation);
      console.log('  - examType:', examType);

      const uploadUrl = `${API_URL}/regulation-question-templates/upload`;
      console.log('🌐 Upload URL:', uploadUrl);

      console.log('📡 Making POST request...');
      const response = await axios.post(uploadUrl, formData, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        },
        timeout: 30000 // 30 second timeout
      });
      
      console.log('✅ Upload successful!');
      console.log('📥 Response:', response.data);
      
      // Success actions
      alert(`Template uploaded successfully! Created ${response.data.partsCount || 0} parts with ${response.data.questionsCount || 0} questions.`);
      
      resetForm();
      await fetchTemplates();
      
    } catch (err) {
      console.error('❌ Upload failed!');
      console.error('❌ Error object:', err);
      console.error('❌ Error message:', err.message);
      console.error('❌ Error response:', err.response?.data);
      console.error('❌ Error status:', err.response?.status);
      
      let errorMessage = 'Upload failed';
      
      if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err.message) {
        errorMessage = err.message;
      } else if (err.response?.status) {
        errorMessage = `Upload failed with status ${err.response.status}`;
      }
      
      console.log('📝 Setting error message:', errorMessage);
      setError(errorMessage);
      alert(`Upload failed: ${errorMessage}`);
      
    } finally {
      console.log('🏁 Upload process completed, setting loading to false');
      setLoading(false);
    }
  };

  const handleEdit = (template) => {
    console.log('🔧 Editing template:', template);
    
    const n = normalizeTemplate(template);
    console.log('🔧 Normalized template:', n);
    
    setEditingId(template._id);
    setRegulation(template.regulation);
    setExamType(template.examType);
    
    if (n.parts && n.parts.length) {
      console.log('🔧 Processing parts for edit:', n.parts);
      
      // Convert database format back to form format
      const formParts = n.parts.map((part, index) => {
        console.log(`🔧 Processing part ${index}:`, part);
        
        // Count questions and determine type
        const questions = part.questions || [];
        let questionType = 'direct';
        let numQuestions = 0;
        let maxMarks = 0;
        let startingNumber = 1;
        
        if (questions.length > 0) {
          maxMarks = questions[0].maxMark || 0;
          startingNumber = questions[0].number || 1;
          
          // Improved either/or detection logic
          // Method 1: Check for explicit either_or types
          const hasEitherOrTypes = questions.some(q => 
            q.type === 'either_or_a' || q.type === 'either_or_b' || q.type === 'either_or'
          );
          
          // Method 2: Check for consecutive question number pairs (Q11/Q12, Q13/Q14, etc.)
          const hasConsecutivePairs = questions.length > 1 && questions.length % 2 === 0;
          let isConsecutivePairs = false;
          
          if (hasConsecutivePairs) {
            // Sort questions by number to check for pairs
            const sortedQuestions = [...questions].sort((a, b) => a.number - b.number);
            isConsecutivePairs = true;
            
            for (let i = 0; i < sortedQuestions.length; i += 2) {
              if (i + 1 < sortedQuestions.length) {
                const current = sortedQuestions[i].number;
                const next = sortedQuestions[i + 1].number;
                // Check if they are consecutive (e.g., 11 and 12, 13 and 14)
                if (next !== current + 1) {
                  isConsecutivePairs = false;
                  break;
                }
              }
            }
          }
          
          // Method 3: Check if the part was originally created as either_or from the part metadata
          const partHasEitherOrType = part.questionType === 'either_or';
          
          console.log(`🔍 Either/or detection for ${part.label}:`, {
            hasEitherOrTypes,
            hasConsecutivePairs,
            isConsecutivePairs,
            partHasEitherOrType,
            questionsLength: questions.length
          });
          
          if (hasEitherOrTypes || isConsecutivePairs || partHasEitherOrType) {
            questionType = 'either_or';
            // Count pairs (each pair = 2 questions)
            numQuestions = Math.floor(questions.length / 2);
          } else {
            questionType = 'direct';
            numQuestions = questions.length;
          }
        }
        
        const formPart = {
          label: part.label || `Part ${String.fromCharCode(65 + index)}`,
          questionType: questionType,
          numQuestions: numQuestions,
          maxMarks: maxMarks,
          startingNumber: startingNumber
        };
        
        console.log(`🔧 Converted part ${index}:`, formPart);
        return formPart;
      });
      
      setParts(formParts);
      setNumParts(formParts.length);
      console.log('🔧 Set form parts:', formParts);
    } else {
      console.log('🔧 No parts found, using defaults');
      setParts(defaultParts());
      setNumParts(1);
    }
    
    setCreateMethod('manual');
    setShowManualForm(true);
    setShowCreateForm(true);
    
    console.log('🔧 Edit setup complete');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this template?')) return;
    try {
      await axios.delete(`${API_URL}/regulation-question-templates/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchTemplates();
    } catch {
      setError('Delete failed');
    }
  };

  const buildPayloadParts = () => {
    console.log('🔧 Building payload parts from:', parts);
    
    const result = parts.map((p) => {
      console.log(`🔧 Processing part: ${p.label}`, p);
      
      const questions = [];
      let currentNum = p.startingNumber || 1;
      
      for (let i = 0; i < (p.numQuestions || 1); i++) {
        if (p.questionType === 'either_or') {
          // Create two questions for either/or
          questions.push({
            number: currentNum,
            maxMark: p.maxMarks,
            type: 'either_or_a'
          });
          questions.push({
            number: currentNum + 1,
            maxMark: p.maxMarks,
            type: 'either_or_b'
          });
          currentNum += 2;
        } else {
          // Create single direct question
          questions.push({
            number: currentNum,
            maxMark: p.maxMarks,
            type: 'direct'
          });
          currentNum += 1;
        }
      }
      
      const partResult = {
        label: (p.label || '').trim() || 'Untitled part',
        questionType: p.questionType,
        numQuestions: p.numQuestions,
        maxMarks: p.maxMarks,
        startingNumber: p.startingNumber,
        questions: questions
      };
      
      console.log('🔧 Part result:', partResult);
      return partResult;
    });
    
    console.log('🔧 Final payload parts:', result);
    return result;
  };

  const handleSubmit = async (e) => {
    console.log('🔥 handleSubmit called!');
    
    if (e) {
      e.preventDefault();
      console.log('✅ preventDefault called');
    }
    
    console.log('📊 Current state:', {
      regulation,
      examType,
      parts,
      loading,
      token: !!token
    });
    
    if (loading) {
      console.log('⚠️ Already loading, skipping...');
      return;
    }
    
    setLoading(true);
    setError('');

    try {
      // Basic validation
      if (!regulation) {
        console.log('❌ No regulation selected');
        setError('Please select a regulation');
        setLoading(false);
        return;
      }

      if (!examType) {
        console.log('❌ No exam type selected');
        setError('Please select an exam type');
        setLoading(false);
        return;
      }

      console.log('✅ Basic validation passed');

      // Validate parts configuration
      let hasValidationError = false;
      
      for (const p of parts) {
        console.log(`🔍 Validating part: ${p.label}`, p);
        
        if (!p.numQuestions || p.numQuestions < 1) {
          setError(`Please specify number of questions for ${p.label}`);
          hasValidationError = true;
          break;
        }
        
        if (!p.maxMarks || p.maxMarks < 1) {
          setError(`Please specify max marks for ${p.label}`);
          hasValidationError = true;
          break;
        }
        
        if (!p.startingNumber || p.startingNumber < 1) {
          setError(`Please specify starting question number for ${p.label}`);
          hasValidationError = true;
          break;
        }
      }

      if (hasValidationError) {
        console.log('❌ Validation failed');
        setLoading(false);
        return;
      }

      console.log('✅ Question validation passed');

      const payload = {
        regulation,
        examType,
        parts: buildPayloadParts()
      };

      console.log('📤 Final payload:', JSON.stringify(payload, null, 2));

      let response;
      const url = editingId 
        ? `${API_URL}/regulation-question-templates/${editingId}`
        : `${API_URL}/regulation-question-templates`;
      
      console.log(`🌐 Making ${editingId ? 'PUT' : 'POST'} request to:`, url);

      if (editingId) {
        response = await axios.put(url, payload, {
          headers: { 
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
      } else {
        response = await axios.post(url, payload, {
          headers: { 
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
      }

      console.log('✅ API Response:', response.data);

      // Success - close modal and refresh
      const successMessage = editingId ? 'Template updated successfully!' : 'Template created successfully!';
      
      resetForm(); // This closes the modal
      await fetchTemplates(); // Refresh the list
      
      alert(successMessage);
      
    } catch (err) {
      console.error('❌ Submit error:', err);
      console.error('❌ Error response:', err.response?.data);
      console.error('❌ Error status:', err.response?.status);
      
      const errorMessage = err.response?.data?.message || err.message || 'Failed to save template';
      setError(errorMessage);
    } finally {
      setLoading(false);
      console.log('🏁 Submit process completed');
    }
  };

  return (
    <div className="regulation-templates-container">
      <Navbar />
      <div className="regulation-templates-content">
        <div className="page-header">
          <div>
            <h1>📋 Question Templates</h1>
            <p>Manage question paper templates for different regulations and exam types</p>
          </div>
          <button 
            className="create-template-btn"
            onClick={() => setShowCreateForm(true)}
          >
            ➕ Create New Template
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}

        {/* Create Template Modal */}
        {showCreateForm && (
          <div className="modal-overlay">
            <div className="modal-content">
              <div className="modal-header">
                <h2>Create Question Template</h2>
                <button className="close-btn" onClick={resetForm}>✕</button>
              </div>

              <div className="wizard-container">
                {!showManualForm && !createMethod && (
                  /* Method Selection */
                  <div className="step-content">
                    <div className="step-form">
                      <h3>How would you like to create the template?</h3>
                      <div className="method-options">
                        <div 
                          className="method-card"
                          onClick={() => handleMethodSelect('manual')}
                        >
                          <div className="method-icon">✏️</div>
                          <h4>Manual Entry</h4>
                          <p>Create template step by step with guided form</p>
                        </div>
                        <div 
                          className="method-card"
                          onClick={() => handleMethodSelect('upload')}
                        >
                          <div className="method-icon">📁</div>
                          <h4>File Upload</h4>
                          <p>Upload template from Excel/CSV file</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Manual Form - Direct Entry */}
                {showManualForm && (
                  <div className="manual-form-container">
                    <form onSubmit={handleSubmit}>
                      {/* Basic Information Section */}
                      <div className="form-section">
                        <h3>📋 Basic Information</h3>
                        
                        {/* Help Section */}
                        <div className="help-section">
                          <h4>💡 Quick Guide:</h4>
                          <div className="help-grid">
                            <div className="help-item">
                              <strong>Number of Questions:</strong> How many questions in this part (e.g., 4 questions)
                            </div>
                            <div className="help-item">
                              <strong>Max Marks:</strong> Points for each question in this part (e.g., 2 marks each)
                            </div>
                            <div className="help-item">
                              <strong>Either/Or Questions:</strong> Creates pairs like Q11/Q12, Q13/Q14 (student chooses one from each pair)
                            </div>
                          </div>
                        </div>
                        
                        <div className="form-columns">
                          <div className="form-group">
                            <label>Regulation *</label>
                            <select
                              value={regulation}
                              onChange={(e) => setRegulation(e.target.value)}
                              className="form-select"
                              required
                            >
                              <option value="">Choose regulation...</option>
                              {regulationsList.map((reg) => (
                                <option key={reg._id} value={reg.code}>
                                  {reg.code} — {reg.name}
                                </option>
                              ))}
                            </select>
                            {regulationsList.length === 0 && (
                              <p className="help-text">No regulations found. Create them first.</p>
                            )}
                          </div>
                          
                          <div className="form-group">
                            <label>Exam Type *</label>
                            <select
                              value={examType}
                              onChange={(e) => setExamType(e.target.value)}
                              className="form-select"
                              required
                            >
                              <option value="">Choose exam type...</option>
                              <option value="CAT">CAT / SAT</option>
                              <option value="ENDSEM">End Semester</option>
                            </select>
                          </div>

                          <div className="form-group">
                            <label>Number of Parts *</label>
                            <select
                              value={numParts}
                              onChange={(e) => {
                                const newNumParts = parseInt(e.target.value);
                                setNumParts(newNumParts);
                                // Initialize parts
                                const newParts = [];
                                for (let i = 0; i < newNumParts; i++) {
                                  const letter = String.fromCharCode(65 + i);
                                  newParts.push({
                                    label: `Part ${letter}`,
                                    questionType: 'direct',
                                    numQuestions: i === 0 ? 4 : i === 1 ? 3 : 5, // Default: Part A=4, Part B=3, Part C=5
                                    maxMarks: i === 0 ? 2 : i === 1 ? 6 : 12, // Default: Part A=2, Part B=6, Part C=12
                                    startingNumber: i === 0 ? 1 : i === 1 ? 5 : 11 // Default: Part A=1, Part B=5, Part C=11
                                  });
                                }
                                setParts(newParts);
                              }}
                              className="form-select"
                              required
                            >
                              {[1, 2, 3, 4, 5].map(num => (
                                <option key={num} value={num}>{num} Part{num > 1 ? 's' : ''}</option>
                              ))}
                            </select>
                          </div>
                        </div>
                      </div>

                      {/* Parts Configuration Section */}
                      <div className="form-section">
                        <h3>📝 Question Paper Structure</h3>
                        <div className="parts-list">
                          {parts.map((part, partIdx) => (
                            <div key={partIdx} className="part-card">
                              <div className="part-header-simple">
                                <h4>{part.label}</h4>
                                <div className="part-settings">
                                  <div className="setting-group">
                                    <label>Question Type:</label>
                                    <select
                                      value={part.questionType}
                                      onChange={(e) => handlePartTypeChange(partIdx, e.target.value)}
                                      className="form-select compact"
                                    >
                                      <option value="direct">Direct Questions</option>
                                      <option value="either_or">Either/Or Questions</option>
                                    </select>
                                  </div>
                                  <div className="setting-group">
                                    <label>Number of Questions:</label>
                                    <input
                                      type="number"
                                      min="1"
                                      max="20"
                                      value={part.numQuestions || 1}
                                      onChange={(e) => handlePartQuestionsCountChange(partIdx, parseInt(e.target.value) || 1)}
                                      className="form-input compact"
                                    />
                                  </div>
                                  <div className="setting-group">
                                    <label>Max Marks (each):</label>
                                    <input
                                      type="number"
                                      min="1"
                                      max="100"
                                      value={part.maxMarks || ''}
                                      onChange={(e) => handlePartMaxMarksChange(partIdx, e.target.value)}
                                      className="form-input compact"
                                      placeholder="e.g., 2"
                                    />
                                  </div>
                                  <div className="setting-group">
                                    <label>Starting Question Number:</label>
                                    <input
                                      type="number"
                                      min="1"
                                      value={part.startingNumber || ''}
                                      onChange={(e) => handlePartStartingNumberChange(partIdx, parseInt(e.target.value) || 1)}
                                      className="form-input compact"
                                      placeholder="e.g., 1"
                                    />
                                  </div>
                                </div>
                              </div>
                              
                              <div className="questions-preview">
                                <h5>📋 Questions Preview:</h5>
                                <div className="preview-content">
                                  {generateQuestionPreview(part, partIdx)}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Form Actions */}
                      <div className="form-actions">
                        <button 
                          type="button" 
                          onClick={resetForm}
                          className="btn-secondary"
                        >
                          Cancel
                        </button>
                        <button 
                          type="submit" 
                          className="btn-primary"
                          disabled={loading || !regulation || !examType}
                          onClick={(e) => {
                            console.log('🖱️ Update Template button clicked!');
                            console.log('📊 Form data:', { regulation, examType, parts });
                            handleSubmit(e);
                          }}
                        >
                          {loading ? (
                            <>
                              <span className="spinner-small"></span>
                              {editingId ? 'Updating...' : 'Creating...'}
                            </>
                          ) : (
                            <>
                              ✅ {editingId ? 'Update Template' : 'Create Template'}
                            </>
                          )}
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {/* File Upload Form - Direct Entry */}
                {createMethod === 'upload' && (
                  <div className="step-content">
                    <div className="step-form">
                      <h3>Upload Template File</h3>
                      
                      {/* Basic Information Row */}
                      <div className="upload-basic-info">
                        <div className="form-group">
                          <label>Regulation:</label>
                          <select
                            value={regulation}
                            onChange={(e) => setRegulation(e.target.value)}
                            className="form-select"
                            required
                          >
                            <option value="">Choose regulation...</option>
                            {regulationsList.map((reg) => (
                              <option key={reg._id} value={reg.code}>
                                {reg.code} — {reg.name}
                              </option>
                            ))}
                          </select>
                        </div>
                        
                        <div className="form-group">
                          <label>Exam Type:</label>
                          <select
                            value={examType}
                            onChange={(e) => setExamType(e.target.value)}
                            className="form-select"
                            required
                          >
                            <option value="">Choose exam type...</option>
                            <option value="CAT">CAT / SAT</option>
                            <option value="ENDSEM">End Semester</option>
                          </select>
                        </div>
                      </div>

                      <div className="upload-area">
                        <div className="upload-box">
                          <div className="upload-icon">📁</div>
                          <p>Choose Excel or CSV file</p>
                          <label className="file-upload-label">
                            <input
                              type="file"
                              accept=".xlsx,.xls,.csv"
                              onChange={(e) => {
                                console.log('📁 File selected:', e.target.files[0]);
                                setUploadFile(e.target.files[0]);
                              }}
                              className="file-input-hidden"
                            />
                            <span className="file-upload-button">
                              📁 Browse Files
                            </span>
                          </label>
                          {uploadFile && (
                            <div className="file-selected">
                              ✅ {uploadFile.name}
                            </div>
                          )}
                        </div>
                        <div className="upload-format">
                          <h4>Expected Format:</h4>
                          <table className="format-table">
                            <thead>
                              <tr>
                                <th>Part</th>
                                <th>Number of Questions</th>
                                <th>Max Marks</th>
                                <th>Type</th>
                              </tr>
                            </thead>
                            <tbody>
                              <tr>
                                <td>Part A</td>
                                <td>4</td>
                                <td>2</td>
                                <td>direct</td>
                              </tr>
                              <tr>
                                <td>Part B</td>
                                <td>3</td>
                                <td>6</td>
                                <td>direct</td>
                              </tr>
                              <tr>
                                <td>Part C</td>
                                <td>5</td>
                                <td>12</td>
                                <td>either_or</td>
                              </tr>
                            </tbody>
                          </table>
                          <div className="format-note">
                            <p><strong>Note:</strong> System will auto-generate question numbers:</p>
                            <ul>
                              <li>Part A (4 questions): Q1, Q2, Q3, Q4 (2 marks each)</li>
                              <li>Part B (3 questions): Q5, Q6, Q7 (6 marks each)</li>
                              <li>Part C (5 either/or): Q8/Q9, Q10/Q11, Q12/Q13, Q14/Q15, Q16/Q17 (12 marks each)</li>
                            </ul>
                          </div>
                        </div>
                      </div>

                      {/* Direct Upload Button */}
                      <div className="upload-actions">
                        <button 
                          type="button" 
                          onClick={resetForm}
                          className="nav-btn prev-btn"
                        >
                          Cancel
                        </button>
                        <button 
                          type="button" 
                          onClick={handleFileUpload}
                          className="nav-btn submit-btn"
                          disabled={loading || !regulation || !examType || !uploadFile}
                        >
                          {loading ? 'Uploading...' : '📁 Upload Template'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* File Upload Flow */}
                {createMethod === 'upload' && !showManualForm && false && (
                  <div className="upload-flow">
                    {/* Step 2: Select Regulation */}
                    {currentStep === 2 && (
                      <div className="step-form">
                        <h3>Select Regulation</h3>
                        <div className="form-group">
                          <label>Regulation:</label>
                          <select
                            value={regulation}
                            onChange={(e) => setRegulation(e.target.value)}
                            className="form-select"
                          >
                            <option value="">Choose regulation...</option>
                            {regulationsList.map((reg) => (
                              <option key={reg._id} value={reg.code}>
                                {reg.code} — {reg.name}
                              </option>
                            ))}
                          </select>
                        </div>
                        <button 
                          onClick={() => regulation && setCurrentStep(3)}
                          className="nav-btn next-btn"
                          disabled={!regulation}
                        >
                          Next →
                        </button>
                      </div>
                    )}

                    {/* Step 3: Select Exam Type */}
                    {currentStep === 3 && (
                      <div className="step-form">
                        <h3>Select Exam Type</h3>
                        <div className="exam-type-options">
                          <div 
                            className={`exam-type-card ${examType === 'CAT' ? 'selected' : ''}`}
                            onClick={() => {
                              setExamType('CAT');
                              setCurrentStep(4);
                            }}
                          >
                            <div className="exam-icon">📝</div>
                            <h4>CAT / SAT</h4>
                            <p>Continuous Assessment Test & Skill Assessment Test</p>
                          </div>
                          <div 
                            className={`exam-type-card ${examType === 'ENDSEM' ? 'selected' : ''}`}
                            onClick={() => {
                              setExamType('ENDSEM');
                              setCurrentStep(4);
                            }}
                          >
                            <div className="exam-icon">📚</div>
                            <h4>End Semester</h4>
                            <p>End Semester Examination</p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Step 4: Upload File */}
                    {currentStep === 4 && (
                      <div className="step-form">
                        <h3>Upload Template File</h3>
                        <div className="upload-area">
                          <div className="upload-box">
                            <div className="upload-icon">📁</div>
                            <p>Choose Excel or CSV file</p>
                            <label className="file-upload-label">
                              <input
                                type="file"
                                accept=".xlsx,.xls,.csv"
                                onChange={(e) => {
                                  console.log('📁 File selected:', e.target.files[0]);
                                  setUploadFile(e.target.files[0]);
                                }}
                                className="file-input-hidden"
                              />
                              <span className="file-upload-button">
                                📁 Browse Files
                              </span>
                            </label>
                            {uploadFile && (
                              <div className="file-selected">
                                ✅ {uploadFile.name}
                              </div>
                            )}
                          </div>
                          <div className="upload-format">
                            <h4>Expected Format:</h4>
                            <table className="format-table">
                              <thead>
                                <tr>
                                  <th>Part</th>
                                  <th>Number of Questions</th>
                                  <th>Max Marks</th>
                                  <th>Type</th>
                                </tr>
                              </thead>
                              <tbody>
                                <tr>
                                  <td>Part A</td>
                                  <td>4</td>
                                  <td>2</td>
                                  <td>direct</td>
                                </tr>
                                <tr>
                                  <td>Part B</td>
                                  <td>3</td>
                                  <td>6</td>
                                  <td>direct</td>
                                </tr>
                                <tr>
                                  <td>Part C</td>
                                  <td>5</td>
                                  <td>12</td>
                                  <td>either_or</td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        </div>
                        <button 
                          onClick={handleFileUpload}
                          className="submit-btn"
                          disabled={loading || !uploadFile}
                        >
                          {loading ? 'Uploading...' : 'Upload Template'}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Templates List */}
        <div className="templates-section">
          <h2>Existing Templates</h2>
          
          {loading && !showCreateForm ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Loading templates...</p>
            </div>
          ) : templates.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📋</div>
              <h3>No Templates Found</h3>
              <p>Create your first question template to get started</p>
            </div>
          ) : (
            <div className="templates-grid">
              {templates.map((template) => {
                const n = normalizeTemplate(template);
                return (
                  <div key={template._id} className="template-card">
                    <div className="template-header">
                      <div className="template-title">
                        <h3>{template.regulation}</h3>
                        <span className="exam-type-badge">
                          {formatExamTypeLabel(template.examType)}
                        </span>
                      </div>
                      <div className="template-actions">
                        <button 
                          onClick={() => handleEdit(template)}
                          className="action-btn edit-btn"
                          title="Edit Template"
                        >
                          ✏️
                        </button>
                        <button 
                          onClick={() => handleDelete(template._id)}
                          className="action-btn delete-btn"
                          title="Delete Template"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                    
                    <div className="template-structure">
                      {(n.parts || []).map((part, i) => (
                        <div key={i} className="part-summary">
                          <div className="part-name">{part.label}</div>
                          <div className="questions-summary">
                            {(part.questions || []).map((q, j) => (
                              <span key={j} className="question-tag">
                                Q{q.number} ({q.maxMark}m)
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    <div className="template-meta">
                      <span>Created: {new Date(template.createdAt).toLocaleDateString()}</span>
                      {template.updatedAt !== template.createdAt && (
                        <span>Updated: {new Date(template.updatedAt).toLocaleDateString()}</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default RegulationQuestionTemplates;
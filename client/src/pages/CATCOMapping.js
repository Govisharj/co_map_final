import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "../styles/COMapping.css";
import {
  normalizeTemplate,
  flattenQuestionNumbers,
  buildRoundRobinMapping,
  sanitizeMappingToTemplate
} from "../utils/regulationQuestionTemplate";

function CATCOMapping() {
  const { subjectId } = useParams();
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [subject, setSubject] = useState(null);
  const [coCount, setCoCount] = useState(5);
  const [catNumber, setCatNumber] = useState(1);
  const [mapping, setMapping] = useState({});
  const [existingMapping, setExistingMapping] = useState(null);
  const [loading, setLoading] = useState(true);
  const [questionTemplate, setQuestionTemplate] = useState(null);

  useEffect(() => {
    fetchData();
  }, [subjectId, catNumber]);

  const fetchData = async () => {
    try {
      const subjectRes = await axios.get(
        `http://localhost:5000/api/staff-subjects/${subjectId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSubject(subjectRes.data);

      const templateRes = await axios.get(
        `http://localhost:5000/api/regulation-question-templates/${subjectRes.data.regulation}/CAT`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const normalized = normalizeTemplate(templateRes.data);
      const nums = flattenQuestionNumbers(normalized);
      if (!nums.length) {
        setQuestionTemplate(null);
      } else {
        setQuestionTemplate(normalized);
      }

      const mappingRes = await axios.get(
        `http://localhost:5000/api/cat-co-mapping/${subjectId}?catNumber=${catNumber}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (mappingRes.data.exists) {
        setExistingMapping(mappingRes.data.mapping);
        const savedCo = mappingRes.data.mapping.coCount;
        setCoCount(savedCo);

        const mappingObj = {};
        Object.entries(mappingRes.data.mapping.mapping).forEach(([key, value]) => {
          mappingObj[key] = value;
        });
        // Drop stale keys (e.g. old 11-question layout) so UI matches regulation template
        setMapping(
          nums.length ? sanitizeMappingToTemplate(mappingObj, nums, savedCo) : {}
        );
      } else if (nums.length) {
        setMapping(buildRoundRobinMapping(nums, coCount));
      } else {
        setMapping({});
      }

      setLoading(false);
    } catch (error) {
      console.error("Error fetching CAT CO mapping data:", error);

      setSubject({
        subjectCode: "Loading...",
        subjectName: "Loading...",
        regulation: "Loading..."
      });
      setQuestionTemplate(null);
      setMapping({});
      setLoading(false);
    }
  };

  const handleMappingChange = (questionNum, coNum) => {
    setMapping({
      ...mapping,
      [questionNum.toString()]: parseInt(coNum, 10)
    });
  };

  const handleCOCountChange = (newCount) => {
    setCoCount(newCount);
    if (!questionTemplate) return;
    const nums = flattenQuestionNumbers(normalizeTemplate(questionTemplate));
    setMapping(buildRoundRobinMapping(nums, newCount));
  };

  const handleCATNumberChange = (newCatNumber) => {
    setCatNumber(newCatNumber);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const nums = flattenQuestionNumbers(normalizeTemplate(questionTemplate));
    const payload = sanitizeMappingToTemplate(mapping, nums, coCount);
    for (const n of nums) {
      if (payload[n.toString()] == null) {
        alert(`Question ${n} is not mapped to any CO`);
        return;
      }
    }

    try {
      await axios.post(
        `http://localhost:5000/api/cat-co-mapping/${subjectId}`,
        { mapping: payload, coCount, catNumber },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert(`CAT ${catNumber} CO mapping saved successfully!`);
      navigate("/staff-dashboard");
    } catch (error) {
      alert(error.response?.data?.message || "Error saving CO mapping");
    }
  };

  if (loading) {
    return (
      <div className="co-mapping-container">
        <Navbar />
        <div className="loading">Loading...</div>
      </div>
    );
  }

  if (!questionTemplate) {
    return (
      <div className="co-mapping-container">
        <Navbar />
        <div className="loading">
          No CAT question template for this regulation. Ask your HOD to define it under Question Templates.
        </div>
      </div>
    );
  }

  const parts = normalizeTemplate(questionTemplate).parts || [];
  const totalQuestions = flattenQuestionNumbers(questionTemplate).length;

  return (
    <div className="co-mapping-container">
      <Navbar />
      <div className="co-mapping-content">
        <div className="co-mapping-header">
          <h2>CAT {catNumber} CO Mapping</h2>
          <p>
            {subject?.subjectCode} - {subject?.subjectName}
          </p>
          <p className="regulation-info">
            Regulation: {subject?.regulation} | {totalQuestions} question
            {totalQuestions !== 1 ? "s" : ""} total
          </p>
        </div>

        <div className="co-mapping-form">
          <div
            className="co-count-selector"
            style={{ display: "flex", gap: "20px", alignItems: "center" }}
          >
            <div>
              <label>CAT:</label>
              <select
                value={catNumber}
                onChange={(e) => handleCATNumberChange(parseInt(e.target.value, 10))}
              >
                <option value={1}>CAT 1</option>
                <option value={2}>CAT 2</option>
              </select>
            </div>
            <div>
              <label>Number of COs:</label>
              <select
                value={coCount}
                onChange={(e) => handleCOCountChange(parseInt(e.target.value, 10))}
              >
                {[1, 2, 3, 4, 5, 6].map((num) => (
                  <option key={num} value={num}>
                    {num} COs
                  </option>
                ))}
              </select>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="parts-container">
              {parts.map((part, pi) => (
                <div key={pi} className="part-section">
                  <h3>{part.label}</h3>
                  <div className="mapping-grid">
                    {(part.questions || []).map((q) => (
                      <div key={q.number} className="mapping-row">
                        <label>
                          Q{q.number} ({q.maxMark} marks):
                        </label>
                        <select
                          value={mapping[q.number.toString()] ?? 1}
                          onChange={(e) => handleMappingChange(q.number, e.target.value)}
                          required
                        >
                          {Array.from({ length: coCount }, (_, i) => i + 1).map((coNum) => (
                            <option key={coNum} value={coNum}>
                              CO {coNum}
                            </option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="mapping-summary">
              <h4>Mapping Summary:</h4>
              <p style={{ fontSize: "0.9rem", color: "#555", marginBottom: 8 }}>
                Aligned with regulation {subject?.regulation} CAT template ({totalQuestions} questions).
              </p>
              <div className="summary-grid">
                {Array.from({ length: coCount }, (_, i) => i + 1).map((coNum) => {
                  const templateKeys = new Set(
                    flattenQuestionNumbers(normalizeTemplate(questionTemplate)).map(String)
                  );
                  const questions = Object.entries(mapping)
                    .filter(([q, co]) => templateKeys.has(q) && co === coNum)
                    .map(([q]) => `Q${q}`)
                    .join(", ");
                  return (
                    <div key={coNum} className="summary-item">
                      <strong>CO {coNum}:</strong> {questions || "None"}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="form-actions">
              <button
                type="button"
                onClick={() => navigate("/staff-dashboard")}
                className="cancel-btn"
              >
                Cancel
              </button>
              <button type="submit" className="submit-btn">
                {existingMapping ? "Update" : "Save"} CO Mapping
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default CATCOMapping;

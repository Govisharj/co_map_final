import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "../styles/COAttainment.css";

function fmtPct(v) {
  if (v === null || v === undefined || Number.isNaN(v)) return "—";
  return `${v}%`;
}

function getLevelBadgeClass(level) {
  if (level === 3) return "level-badge level-3";
  if (level === 2) return "level-badge level-2";
  if (level === 1) return "level-badge level-1";
  return "level-badge level-0";
}

function COBalance() {
  const { baseSubjectId } = useParams();
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAttainmentLevels, setShowAttainmentLevels] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await axios.get(
          `http://localhost:5000/api/co-balance/${baseSubjectId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setData(res.data);
      } catch (e) {
        setError(e.response?.data?.message || "Failed to load CO balance");
      }
      setLoading(false);
    };
    load();
  }, [baseSubjectId, token]);

  if (loading) {
    return (
      <div className="co-attainment-page">
        <Navbar />
        <div className="co-attainment-inner loading">Loading CO balance…</div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="co-attainment-page">
        <Navbar />
        <div className="co-attainment-inner error">{error || "No data"}</div>
      </div>
    );
  }

  const { baseSubject, sections, maxCo, combinedCo, levels } = data;
  const coList = Array.from({ length: maxCo }, (_, i) => i + 1);

  return (
    <div className="co-attainment-page">
      <Navbar />
      <div className="co-attainment-inner">
        <div className="co-attainment-header">
          <button type="button" className="back-btn" onClick={() => navigate("/admin-subjects")}>
            ← Back
          </button>
          <h1>CO Balance & Attainment</h1>
          <p className="sub-meta">
            {baseSubject.subjectCode} — {baseSubject.subjectName} · Regulation {baseSubject.regulation} · {baseSubject.academicYear}
          </p>
          <div className="formula-box">
            <strong>Section-wise CO:</strong> Class average net CO attainment fetched dynamically from each section's calculated results.
            <br />
            <strong>Combined CO:</strong> Calculated as the average of net CO attainments across all available sections.
            <br />
            <strong>Attainment Levels:</strong> Based on threshold ({baseSubject.threshold}%). 
            Level 1: ≥ {baseSubject.threshold}%, Level 2: ≥ {baseSubject.threshold + 10}%, Level 3: ≥ {baseSubject.threshold + 20}%.
          </div>
        </div>

        {sections.length === 0 ? (
          <div className="no-data-msg">
            No CO attainment data available for any section yet. 
            Staff members need to calculate CO attainment for their respective sections first.
          </div>
        ) : (
          <>
            <div className="table-wrap">
              <table className="co-attainment-table">
                <thead>
                  <tr>
                    <th>Section</th>
                    <th>Students</th>
                    {coList.map((c) => (
                      <th key={`head-co-${c}`}>CO{c}</th>
                    ))}
                    <th>Last Updated</th>
                  </tr>
                </thead>
                <tbody>
                  {sections.map((s) => (
                    <tr key={s.section}>
                      <td className="section-cell">Section {s.section}</td>
                      <td>{s.studentCount}</td>
                      {coList.map((c) => (
                        <td key={`${s.section}-co-${c}`} className="pct-cell">
                          {fmtPct(s.attainmentValues[String(c)])}
                        </td>
                      ))}
                      <td className="date-cell">{new Date(s.updatedAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                  <tr className="avg-row combined-row">
                    <td colSpan={2}>
                      <strong>Combined CO (All Sections)</strong>
                    </td>
                    {coList.map((c) => (
                      <td key={`combined-co-${c}`} className="pct-cell net-head">
                        <strong>{fmtPct(combinedCo[String(c)])}</strong>
                      </td>
                    ))}
                    <td className="muted">—</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="balance-actions">
              <button 
                className="check-attainment-btn"
                onClick={() => setShowAttainmentLevels(!showAttainmentLevels)}
              >
                {showAttainmentLevels ? "Hide Attainment Levels" : "Check Attainment Levels"}
              </button>
            </div>

            {showAttainmentLevels && (
              <div className="attainment-levels-section">
                <h3>CO Attainment Levels</h3>
                <div className="levels-grid">
                  {coList.map((c) => (
                    <div key={`level-card-${c}`} className="level-card">
                      <div className="level-card-header">CO{c}</div>
                      <div className="level-card-body">
                        <div className="level-value">{fmtPct(combinedCo[String(c)])}</div>
                        <div className={getLevelBadgeClass(levels[String(c)])}>
                          Level {levels[String(c)]}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="level-legend">
                  <div className="legend-item"><span className="dot level-3"></span> Level 3: Excellent (≥ {baseSubject.threshold + 20}%)</div>
                  <div className="legend-item"><span className="dot level-2"></span> Level 2: Very Good (≥ {baseSubject.threshold + 10}%)</div>
                  <div className="legend-item"><span className="dot level-1"></span> Level 1: Good (≥ {baseSubject.threshold}%)</div>
                  <div className="legend-item"><span className="dot level-0"></span> Level 0: Below Threshold (&lt; {baseSubject.threshold}%)</div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default COBalance;

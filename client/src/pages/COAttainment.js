import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "../styles/COAttainment.css";

const EXAMS = ["CAT1", "CAT2", "SAT", "EndSem"];

function fmtPct(v) {
  if (v === null || v === undefined || Number.isNaN(v)) return "—";
  return `${v}%`;
}

function COAttainment() {
  const { subjectId } = useParams();
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await axios.get(
          `http://localhost:5000/api/co-attainment/${subjectId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setData(res.data);
      } catch (e) {
        setError(e.response?.data?.message || "Failed to load CO attainment");
      }
      setLoading(false);
    };
    load();
  }, [subjectId, token]);

  if (loading) {
    return (
      <div className="co-attainment-page">
        <Navbar />
        <div className="co-attainment-inner loading">Loading CO attainment…</div>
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

  const { subject, maxCo, students, classAverageNetCo, coMappingsPresent, templates } = data;
  const coList = Array.from({ length: maxCo }, (_, i) => i + 1);

  return (
    <div className="co-attainment-page">
      <Navbar />
      <div className="co-attainment-inner">
        <div className="co-attainment-header">
          <button type="button" className="back-btn" onClick={() => navigate("/staff-dashboard")}>
            ← Back
          </button>
          <h1>CO attainment</h1>
          <p className="sub-meta">
            {subject.subjectCode} — {subject.subjectName} · Regulation {subject.regulation} · Section{" "}
            {subject.section} · {subject.academicYear}
          </p>
          <div className="formula-box">
            <strong>Formula (each exam):</strong> CO score = (sum of marks mapped to that CO ÷ sum of max marks for
            those questions) × 100
            <br />
            <strong>Net CO:</strong> combined across CAT1, CAT2, SAT, and End Sem using the same ratio on merged sums
            of marks and max marks for each CO.
            <br />
            <strong>Special Case (Either/Or):</strong> For Part C questions with 12 marks (e.g., Q11 vs Q12), the
            system takes the maximum of the pair. Subparts (e.g., 11a + 11b) are summed for each question.
          </div>
          <div className="mapping-flags">
            CO mappings: CAT1 {coMappingsPresent.CAT1 ? "✓" : "✗"} · CAT2{" "}
            {coMappingsPresent.CAT2 ? "✓" : "✗"} · SAT {coMappingsPresent.SAT ? "✓" : "✗"} · End Sem{" "}
            {coMappingsPresent.EndSem ? "✓" : "✗"}
          </div>
        </div>

        <div className="table-wrap">
          <table className="co-attainment-table">
            <thead>
              <tr>
                <th rowSpan={2}>Reg. no.</th>
                <th rowSpan={2}>Name</th>
                {EXAMS.map((ex) => (
                  <th key={ex} colSpan={coList.length}>
                    {ex}
                  </th>
                ))}
                <th colSpan={coList.length} className="net-head">
                  Net (all exams)
                </th>
              </tr>
              <tr>
                {EXAMS.map((ex) =>
                  coList.map((c) => (
                    <th key={`${ex}-co-${c}`} className="co-sub">
                      CO{c}
                    </th>
                  ))
                )}
                {coList.map((c) => (
                  <th key={`net-co-${c}`} className="co-sub net-head">
                    CO{c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s.studentId}>
                  <td>{s.regNo}</td>
                  <td>{s.name}</td>
                  {EXAMS.map((ex) =>
                    coList.map((c) => {
                      const cell = s.byExam[ex];
                      const v =
                        cell && !cell.missing && cell.coScores
                          ? cell.coScores[String(c)]
                          : null;
                      return (
                        <td key={`${s.studentId}-${ex}-${c}`} className="pct-cell">
                          {fmtPct(v)}
                        </td>
                      );
                    })
                  )}
                  {coList.map((c) => (
                    <td key={`${s.studentId}-net-${c}`} className="pct-cell net-cell">
                      {fmtPct(s.netCo[String(c)])}
                    </td>
                  ))}
                </tr>
              ))}
              <tr className="avg-row">
                <td colSpan={2}>
                  <strong>Class average (net)</strong>
                </td>
                {EXAMS.map((ex) =>
                  coList.map((c) => (
                    <td key={`avg-empty-${ex}-${c}`} className="pct-cell muted">
                      —
                    </td>
                  ))
                )}
                {coList.map((c) => (
                  <td key={`avg-net-${c}`} className="pct-cell net-cell">
                    <strong>{fmtPct(classAverageNetCo[String(c)])}</strong>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>

        <p className="template-hint">
          Template question numbers (CAT shared with SAT max marks):{" "}
          {(templates.catQuestionNumbers || []).join(", ") || "—"} · End Sem:{" "}
          {(templates.endSemQuestionNumbers || []).join(", ") || "—"}
        </p>
      </div>
    </div>
  );
}

export default COAttainment;

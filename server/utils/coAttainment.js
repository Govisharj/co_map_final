const { normalizeTemplate, flattenQuestionNumbers } = require("./regulationQuestionTemplate");

function mapToPlainObject(m) {
  if (!m) return {};
  if (m instanceof Map) return Object.fromEntries(m);
  if (typeof m.get === "function" && typeof m.entries === "function") {
    return Object.fromEntries(m.entries());
  }
  return { ...m };
}

/** Max marks per global question number from regulation template */
function maxMarksByQuestionFromTemplate(templateDoc) {
  const t = normalizeTemplate(templateDoc);
  const map = {};
  if (!t || !t.parts) return map;
  for (const part of t.parts) {
    for (const q of part.questions || []) {
      const n = Number(q.number);
      const mx = Number(q.maxMark);
      if (!Number.isNaN(n) && !Number.isNaN(mx)) map[n] = mx;
    }
  }
  return map;
}

/**
 * CO% = (sum of marks for questions mapped to CO) / (sum of max marks for those questions) * 100
 * Handles "Either/Or" logic for Part C (max marks = 12).
 */
function coPercentagesFromMapping(marksByQ, coMapObj, maxByQ) {
  const totals = {};
  const qNums = Object.keys(coMapObj)
    .map(Number)
    .sort((a, b) => a - b);

  for (let i = 0; i < qNums.length; i++) {
    const q1 = qNums[i];
    const q1Str = String(q1);
    const coNum1 = Number(coMapObj[q1Str]);
    const max1 = Number(maxByQ[q1] ?? 0);
    const mark1 = Number(marksByQ[q1] ?? 0);

    if (Number.isNaN(coNum1) || coNum1 < 1) continue;

    // Either/Or Check: If max mark is 12, check if next question is also 12
    const q2 = qNums[i + 1];
    const q2Str = q2 ? String(q2) : null;
    const max2 = q2 ? Number(maxByQ[q2] ?? 0) : 0;

    if (max1 === 12 && max2 === 12) {
      // It's an Either/Or pair (e.g. 11 vs 12)
      const mark2 = Number(marksByQ[q2] ?? 0);
      const combinedMark = Math.max(mark1, mark2);
      const combinedMax = 12;

      if (!totals[coNum1]) totals[coNum1] = { sumMarks: 0, sumMax: 0 };
      totals[coNum1].sumMarks += combinedMark;
      totals[coNum1].sumMax += combinedMax;

      i++; // Skip the next question
    } else {
      // Standard question
      if (!totals[coNum1]) totals[coNum1] = { sumMarks: 0, sumMax: 0 };
      totals[coNum1].sumMarks += Number.isFinite(mark1) && mark1 >= 0 ? mark1 : 0;
      totals[coNum1].sumMax += Number.isFinite(max1) && max1 > 0 ? max1 : 0;
    }
  }

  const coScores = {};
  for (const [co, t] of Object.entries(totals)) {
    coScores[co] =
      t.sumMax > 0 ? Math.round((t.sumMarks / t.sumMax) * 1000) / 10 : null;
  }
  return { coScores, totals };
}

function mergeTotalsForNet(acc, totals) {
  if (!totals) return acc;
  for (const [co, t] of Object.entries(totals)) {
    if (!acc[co]) acc[co] = { sumMarks: 0, sumMax: 0 };
    acc[co].sumMarks += t.sumMarks;
    acc[co].sumMax += t.sumMax;
  }
  return acc;
}

function netFromMerged(mergedTotals) {
  const net = {};
  for (const [co, t] of Object.entries(mergedTotals)) {
    net[co] =
      t.sumMax > 0 ? Math.round((t.sumMarks / t.sumMax) * 1000) / 10 : null;
  }
  return net;
}

function getCatMarksByQuestion(catDoc, questionNums) {
  const out = {};
  for (const q of questionNums) {
    const key = `q${q}`;
    let v = catDoc[key];
    if (v === undefined || v === null || v < 0) v = 0;
    out[q] = v;
  }
  return out;
}

function getSatMarkForQuestion(doc, qNum) {
  const single = {
    1: "a1",
    2: "a2",
    3: "a3",
    4: "a4",
    5: "b5",
    6: "b6",
    7: "b7"
  };
  if (single[qNum]) {
    const v = doc[single[qNum]];
    return v !== undefined && v !== null && v >= 0 ? v : 0;
  }
  const pairs = {
    8: ["c8a", "c8b"],
    9: ["c9a", "c9b"],
    10: ["c10a", "c10b"],
    11: ["c11a", "c11b"]
  };
  const pr = pairs[qNum];
  if (!pr) return 0;
  const va = doc[pr[0]];
  const vb = doc[pr[1]];
  const a = va !== undefined && va !== null && va >= 0 ? va : 0;
  const b = vb !== undefined && vb !== null && vb >= 0 ? vb : 0;
  // Previously max(a, b), but now sum them (e.g. 11a + 11b = 11)
  return a + b;
}

function getSatMarksByQuestion(satDoc, questionNums) {
  const out = {};
  for (const q of questionNums) {
    out[q] = getSatMarkForQuestion(satDoc, q);
  }
  return out;
}

function getEndSemMarkForQuestion(doc, qNum) {
  if (!doc.partA || !doc.partB || !doc.partC) return 0;
  if (qNum >= 1 && qNum <= 5) {
    const v = doc.partA[qNum - 1];
    return v !== undefined && v !== null && v >= 0 ? v : 0;
  }
  if (qNum >= 6 && qNum <= 10) {
    const v = doc.partB[qNum - 6];
    return v !== undefined && v !== null && v >= 0 ? v : 0;
  }
  if (qNum >= 11 && qNum <= 20) {
    const idx = qNum - 11;
    const pair = doc.partC[idx];
    if (!pair) return 0;
    const a = pair.a !== undefined && pair.a !== null && pair.a >= 0 ? pair.a : 0;
    const b = pair.b !== undefined && pair.b !== null && pair.b >= 0 ? pair.b : 0;
    // Previously max(a, b), but now sum them (e.g. 11a + 11b = 11)
    return a + b;
  }
  return 0;
}

function getEndSemMarksByQuestion(endDoc, questionNums) {
  const out = {};
  for (const q of questionNums) {
    out[q] = getEndSemMarkForQuestion(endDoc, q);
  }
  return out;
}

module.exports = {
  mapToPlainObject,
  maxMarksByQuestionFromTemplate,
  coPercentagesFromMapping,
  mergeTotalsForNet,
  netFromMerged,
  getCatMarksByQuestion,
  getSatMarkForQuestion,
  getSatMarksByQuestion,
  getEndSemMarkForQuestion,
  getEndSemMarksByQuestion
};

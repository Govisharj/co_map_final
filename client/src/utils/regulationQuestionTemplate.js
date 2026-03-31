/** Same shape as server: parts + questions, or legacy flat questions. */

export function normalizeTemplate(doc) {
  if (!doc) return null;
  const ret = { ...doc };
  if (ret.parts && ret.parts.length > 0) return ret;
  if (ret.questions && ret.questions.length > 0) {
    ret.parts = [
      {
        label: "General",
        questions: ret.questions.map((q) => ({
          number: q.number,
          maxMark: q.maxMark
        }))
      }
    ];
  } else {
    ret.parts = [];
  }
  return ret;
}

export function flattenQuestionNumbers(doc) {
  const t = normalizeTemplate(doc);
  if (!t || !t.parts) return [];
  const nums = [];
  for (const p of t.parts) {
    for (const q of p.questions || []) {
      if (q.number != null && !Number.isNaN(Number(q.number))) {
        nums.push(Number(q.number));
      }
    }
  }
  return [...new Set(nums)].sort((a, b) => a - b);
}

export function buildRoundRobinMapping(questionNums, coCount) {
  const m = {};
  const c = Math.min(Math.max(coCount, 1), 6);
  questionNums.forEach((n, i) => {
    m[n.toString()] = (i % c) + 1;
  });
  return m;
}

/**
 * Keep only question numbers that exist in the current regulation template.
 * Drops stale keys (e.g. old 11-question layout). Fills missing keys with round-robin COs.
 */
export function sanitizeMappingToTemplate(existingMap, questionNums, coCount) {
  const c = Math.min(Math.max(coCount, 1), 6);
  const out = {};
  questionNums.forEach((n, i) => {
    const key = n.toString();
    const raw = existingMap[key];
    if (raw != null && raw !== "" && !Number.isNaN(Number(raw))) {
      const v = Number(raw);
      out[key] = v >= 1 && v <= 6 ? v : (i % c) + 1;
    } else {
      out[key] = (i % c) + 1;
    }
  });
  return out;
}

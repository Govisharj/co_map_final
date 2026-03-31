/**
 * Regulation question templates: parts with nested questions, or legacy flat `questions`.
 */

function normalizeTemplate(doc) {
  if (!doc) return null;
  const ret =
    doc && typeof doc.toObject === "function" ? doc.toObject() : { ...doc };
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

function flattenQuestionNumbers(doc) {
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

function validatePartsUniqueQuestionNumbers(parts) {
  const seen = new Set();
  for (const p of parts || []) {
    for (const q of p.questions || []) {
      const n = Number(q.number);
      if (seen.has(n)) return `Duplicate question number ${n} across parts`;
      seen.add(n);
    }
  }
  return null;
}

/**
 * CO mapping must contain exactly the question keys from the regulation template — no extras (stale Q1–Q11) and no missing.
 * Returns { ok: true, mapping } or { ok: false, message }.
 */
function normalizeCOMappingForSave(bodyMapping, expectedQuestionNumbers) {
  if (!bodyMapping || typeof bodyMapping !== "object") {
    return { ok: false, message: "Invalid mapping format" };
  }
  const expected = [...expectedQuestionNumbers].sort((a, b) => a - b);
  const expectedSet = new Set(expected.map((n) => n.toString()));

  for (const k of Object.keys(bodyMapping)) {
    if (!expectedSet.has(k)) {
      return {
        ok: false,
        message: `Question ${k} is not in the regulation question template. Re-save CO mapping after updating the template, or remove stale question keys.`
      };
    }
  }

  const out = {};
  for (const n of expected) {
    const k = n.toString();
    if (bodyMapping[k] == null || bodyMapping[k] === "") {
      return { ok: false, message: `Question ${n} is not mapped to any CO` };
    }
    const v = Number(bodyMapping[k]);
    if (Number.isNaN(v) || v < 1 || v > 6) {
      return { ok: false, message: `Invalid CO assignment for question ${n}` };
    }
    out[k] = v;
  }
  return { ok: true, mapping: out };
}

module.exports = {
  normalizeTemplate,
  flattenQuestionNumbers,
  validatePartsUniqueQuestionNumbers,
  normalizeCOMappingForSave
};

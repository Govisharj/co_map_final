const express = require("express");
const router = express.Router();
const StaffSubject = require("../models/StaffSubject");
const Enrollment = require("../models/Enrollment");
const RegulationQuestionTemplate = require("../models/RegulationQuestionTemplate");
const CATCOMapping = require("../models/CATCOMapping");
const EndSemCOMapping = require("../models/EndSemCOMapping");
const COMapping = require("../models/COMapping");
const CATMarks = require("../models/CATMarks");
const SATMarks = require("../models/SATMarks");
const EndSemResult = require("../models/EndSemResult");
const COAttainmentResult = require("../models/COAttainmentResult");
const { verifyToken } = require("../middleware/auth");
const {
  mapToPlainObject,
  maxMarksByQuestionFromTemplate,
  coPercentagesFromMapping,
  mergeTotalsForNet,
  netFromMerged,
  getCatMarksByQuestion,
  getSatMarksByQuestion,
  getEndSemMarksByQuestion
} = require("../utils/coAttainment");
const BaseSubject = require("../models/BaseSubject");

/**
 * Admin: Get CO balance for a base subject (across all sections)
 */
router.get("/co-balance/:baseSubjectId", verifyToken, async (req, res) => {
  try {
    const { baseSubjectId } = req.params;

    const baseSubject = await BaseSubject.findById(baseSubjectId);
    if (!baseSubject) {
      return res.status(404).json({ message: "Base subject not found" });
    }

    // Fetch all attainment results for this base subject in the current academic year
    const results = await COAttainmentResult.find({
      baseSubjectId,
      academicYear: baseSubject.academicYear
    }).sort({ section: 1 });

    if (results.length === 0) {
      return res.json({
        baseSubject,
        sections: [],
        combinedCo: {},
        message: "No CO attainment results found for any section yet."
      });
    }

    const maxCo = Math.max(...results.map((r) => r.maxCo || 6));
    const combinedCo = {};

    // Calculate combined CO (Average across sections)
    for (let c = 1; c <= maxCo; c++) {
      const key = String(c);
      const vals = results
        .map((r) => r.attainmentValues.get(key))
        .filter((v) => v !== undefined && v !== null);

      combinedCo[key] =
        vals.length > 0
          ? Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10
          : null;
    }

    // Define attainment levels based on threshold
    // Level 1: >= threshold
    // Level 2: >= threshold + 10
    // Level 3: >= threshold + 20
    const threshold = baseSubject.threshold || 50;
    const levels = {};
    for (const [co, val] of Object.entries(combinedCo)) {
      if (val === null) {
        levels[co] = 0;
        continue;
      }
      if (val >= threshold + 20) levels[co] = 3;
      else if (val >= threshold + 10) levels[co] = 2;
      else if (val >= threshold) levels[co] = 1;
      else levels[co] = 0;
    }

    res.json({
      baseSubject: {
        _id: baseSubject._id,
        subjectCode: baseSubject.subjectCode,
        subjectName: baseSubject.subjectName,
        regulation: baseSubject.regulation,
        academicYear: baseSubject.academicYear,
        threshold
      },
      sections: results.map((r) => ({
        section: r.section,
        attainmentValues: Object.fromEntries(r.attainmentValues),
        studentCount: r.studentCount,
        updatedAt: r.updatedAt
      })),
      maxCo,
      combinedCo,
      levels
    });
  } catch (error) {
    console.error("co-balance error:", error);
    res.status(500).json({ message: error.message || "Error fetching CO balance" });
  }
});

/**
 * CO attainment: per exam CO% and net CO% across CAT1, CAT2, SAT, End Sem
 * Formula per exam: (sum marks for CO / sum max marks for those questions) * 100
 * Net: same formula with sums merged across all available exams.
 */
router.get("/co-attainment/:subjectId", verifyToken, async (req, res) => {
  try {
    const { subjectId } = req.params;

    const staffSubject = await StaffSubject.findById(subjectId).populate("baseSubject");
    if (!staffSubject) {
      return res.status(404).json({ message: "Staff subject not found" });
    }

    if (req.user.role === "staff" && staffSubject.staffId.toString() !== req.user.id) {
      return res.status(403).json({ message: "Access denied" });
    }

    const regulation = staffSubject.regulation;
    const filterCtx = {
      regulation: staffSubject.regulation,
      academicYear: staffSubject.academicYear,
      section: staffSubject.section
    };

    const qNumsFromMap = (m) =>
      m && Object.keys(m).length
        ? Object.keys(m)
            .map(Number)
            .filter((n) => !Number.isNaN(n))
            .sort((a, b) => a - b)
        : [];

    const catTemplate = await RegulationQuestionTemplate.findOne({
      regulation,
      examType: "CAT"
    });
    const endSemTemplate = await RegulationQuestionTemplate.findOne({
      regulation,
      examType: "ENDSEM"
    });

    const maxCat = maxMarksByQuestionFromTemplate(catTemplate);
    const maxEnd = maxMarksByQuestionFromTemplate(endSemTemplate);

    const catKeys = Object.keys(maxCat).map(Number).sort((a, b) => a - b);
    const endKeys = Object.keys(maxEnd).map(Number).sort((a, b) => a - b);

    const catCo1 = await CATCOMapping.findOne({
      subjectId,
      catNumber: 1,
      ...filterCtx
    });
    const catCo2 = await CATCOMapping.findOne({
      subjectId,
      catNumber: 2,
      ...filterCtx
    });
    const satCo = await COMapping.findOne({
      subjectId,
      examType: "SAT",
      ...filterCtx
    });
    const endCo = await EndSemCOMapping.findOne({
      subjectId,
      ...filterCtx
    });

    const mapCat1 = catCo1 ? mapToPlainObject(catCo1.mapping) : null;
    const mapCat2 = catCo2 ? mapToPlainObject(catCo2.mapping) : null;
    const mapSat = satCo ? mapToPlainObject(satCo.mapping) : null;
    const mapEnd = endCo ? mapToPlainObject(endCo.mapping) : null;

    const coCounts = [
      catCo1?.coCount,
      catCo2?.coCount,
      satCo?.coCount,
      endCo?.coCount
    ].filter(Boolean);
    const maxCo = coCounts.length ? Math.max(...coCounts) : 6;

    const enrollments = await Enrollment.find({ subjectId })
      .populate("studentId")
      .sort({ "studentId.regNo": 1 });

    const cat1Marks = await CATMarks.find({ subjectId, catNumber: 1 });
    const cat2Marks = await CATMarks.find({ subjectId, catNumber: 2 });
    const satMarks = await SATMarks.find({ subjectId });
    const endMarks = await EndSemResult.find({ subjectId });

    const byStudentCat1 = new Map(cat1Marks.map((m) => [m.studentId.toString(), m]));
    const byStudentCat2 = new Map(cat2Marks.map((m) => [m.studentId.toString(), m]));
    const byStudentSat = new Map(satMarks.map((m) => [m.studentId.toString(), m]));
    const byStudentEnd = new Map(endMarks.map((m) => [m.studentId.toString(), m]));

    const students = enrollments.map((en) => {
      const st = en.studentId;
      if (!st) return null;
      const sid = st._id.toString();

      const row = {
        studentId: sid,
        regNo: st.regNo,
        name: st.name,
        byExam: {},
        netCo: {},
        mergedTotals: {}
      };

      let merged = {};

      const runExam = (label, coMap, maxByQ, marksByQ) => {
        if (!coMap || !Object.keys(coMap).length) {
          row.byExam[label] = { missing: true, reason: "CO mapping not set" };
          return;
        }
        const qs = qNumsFromMap(coMap);
        const base = marksByQ || {};
        const filled = {};
        for (const q of qs) {
          const v = base[q];
          filled[q] = v !== undefined && v !== null && !Number.isNaN(Number(v)) ? Number(v) : 0;
        }
        const { coScores, totals } = coPercentagesFromMapping(filled, coMap, maxByQ);
        row.byExam[label] = { coScores, totals, missing: false };
        merged = mergeTotalsForNet(merged, totals);
      };

      const c1 = byStudentCat1.get(sid);
      if (mapCat1 && Object.keys(maxCat).length) {
        const qn = qNumsFromMap(mapCat1);
        const mq = c1 ? getCatMarksByQuestion(c1, qn) : {};
        runExam("CAT1", mapCat1, maxCat, mq);
      } else {
        row.byExam.CAT1 = { missing: true, reason: "CAT regulation template or CO mapping missing" };
      }

      const c2 = byStudentCat2.get(sid);
      if (mapCat2 && Object.keys(maxCat).length) {
        const qn = qNumsFromMap(mapCat2);
        const mq = c2 ? getCatMarksByQuestion(c2, qn) : {};
        runExam("CAT2", mapCat2, maxCat, mq);
      } else {
        row.byExam.CAT2 = { missing: true, reason: "CAT regulation template or CO mapping missing" };
      }

      const sm = byStudentSat.get(sid);
      if (mapSat && Object.keys(maxCat).length) {
        const qn = qNumsFromMap(mapSat);
        const mq = sm ? getSatMarksByQuestion(sm, qn) : {};
        runExam("SAT", mapSat, maxCat, mq);
      } else {
        row.byExam.SAT = { missing: true, reason: "SAT CO mapping or CAT max-mark template missing" };
      }

      const em = byStudentEnd.get(sid);
      if (mapEnd && Object.keys(maxEnd).length) {
        const qn = qNumsFromMap(mapEnd);
        const mq = em ? getEndSemMarksByQuestion(em, qn) : {};
        runExam("EndSem", mapEnd, maxEnd, mq);
      } else {
        row.byExam.EndSem = {
          missing: true,
          reason: "End Sem regulation template or CO mapping missing"
        };
      }

      row.mergedTotals = merged;
      row.netCo = netFromMerged(merged);

      return row;
    }).filter(Boolean);

    const classNet = {};
    for (let c = 1; c <= maxCo; c++) {
      const key = String(c);
      const vals = students
        .map((s) => s.netCo[key])
        .filter((v) => v !== null && v !== undefined && !Number.isNaN(v));
      classNet[key] =
        vals.length > 0
          ? Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10
          : null;
    }

    // --- Dynamic update of COAttainmentResult ---
    if (students.length > 0) {
      try {
        const attainmentValues = {};
        for (const [key, val] of Object.entries(classNet)) {
          if (val !== null) attainmentValues[key] = val;
        }

        await COAttainmentResult.findOneAndUpdate(
          { subjectId },
          {
            subjectId,
            baseSubjectId: staffSubject.baseSubject._id,
            subjectCode: staffSubject.subjectCode,
            subjectName: staffSubject.subjectName,
            regulation: staffSubject.regulation,
            academicYear: staffSubject.academicYear,
            section: staffSubject.section,
            department: staffSubject.department,
            attainmentValues,
            maxCo,
            studentCount: students.length,
            updatedAt: new Date()
          },
          { upsert: true, new: true }
        );
        console.log(`Updated dynamic CO attainment for ${staffSubject.subjectCode} Section ${staffSubject.section}`);
      } catch (saveError) {
        console.error("Error saving dynamic CO attainment:", saveError);
      }
    }

    res.json({
      subject: {
        _id: staffSubject._id,
        subjectCode: staffSubject.subjectCode,
        subjectName: staffSubject.subjectName,
        regulation,
        section: staffSubject.section,
        academicYear: staffSubject.academicYear,
        semester: staffSubject.semester
      },
      maxCo,
      templates: {
        catQuestionNumbers: catKeys,
        endSemQuestionNumbers: endKeys
      },
      coMappingsPresent: {
        CAT1: !!mapCat1,
        CAT2: !!mapCat2,
        SAT: !!mapSat,
        EndSem: !!mapEnd
      },
      students,
      classAverageNetCo: classNet
    });
  } catch (error) {
    console.error("co-attainment:", error);
    res.status(500).json({ message: error.message || "Error computing CO attainment" });
  }
});

module.exports = router;

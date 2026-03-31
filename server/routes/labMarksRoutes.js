const express = require("express");
const router = express.Router();
const multer = require("multer");
const XLSX = require("xlsx");

const LabExperimentMarks = require("../models/LabExperimentMarks");
const LabExamMarks = require("../models/LabExamMarks");
const StaffSubject = require("../models/StaffSubject");
const Student = require("../models/Student");
const Enrollment = require("../models/Enrollment");
const { verifyToken } = require("../middleware/auth");

const upload = multer({ storage: multer.memoryStorage() });

console.log("🚀 Lab Marks Routes loaded successfully!");

// Upload Lab Experiment Marks
router.post("/upload-experiments/:subjectId", verifyToken, upload.single("file"), async (req, res) => {
  try {
    const { subjectId } = req.params;
    const staffSubject = await StaffSubject.findById(subjectId);
    if (!staffSubject) return res.status(404).json({ message: "Staff subject not found" });

    if (!req.file) return res.status(400).json({ message: "No file uploaded" });

    const workbook = XLSX.read(req.file.buffer, { type: "buffer" });
    const worksheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = XLSX.utils.sheet_to_json(worksheet);

    const numExp = staffSubject.numberOfExperiments || 0;
    let uploaded = 0;
    let skipped = 0;
    let studentNotFound = 0;

    for (const row of data) {
      // Find the key that looks like a registration number
      const regKey = Object.keys(row).find(k => 
        ["reg no", "reg. no", "registration number", "register number", "register no"].includes(k.toLowerCase().trim())
      );
      let rawRegNo = regKey ? row[regKey] : null;
      
      // Clean registration number: trim spaces and remove leading/trailing single quotes
      const regNo = rawRegNo ? String(rawRegNo).trim().replace(/^'|'$/g, '').trim() : null;

      if (!regNo) {
        skipped++;
        continue;
      }

      const student = await Student.findOne({ 
        regNo: { $regex: new RegExp(`^${regNo}$`, "i") } 
      });

      if (!student) {
        studentNotFound++;
        continue;
      }

      const experimentMarks = {};
      let total = 0;
      for (let i = 1; i <= numExp; i++) {
        // Try to find Exp X key case-insensitively
        const expKey = Object.keys(row).find(k => 
          [`exp ${i}`, `exp${i}`].includes(k.toLowerCase().trim())
        );
        const mark = expKey ? parseFloat(row[expKey] || 0) : 0;
        experimentMarks[i.toString()] = mark;
        total += mark;
      }

      const average = numExp > 0 ? total / numExp : 0;

      await LabExperimentMarks.findOneAndUpdate(
        { subjectId, studentId: student._id },
        {
          subjectId,
          studentId: student._id,
          experimentMarks,
          totalMarks: total,
          averageMarks: average,
          updatedAt: new Date()
        },
        { upsert: true, new: true }
      );
      uploaded++;
    }

    let resultMsg = `Successfully uploaded lab experiments for ${uploaded} students.`;
    if (studentNotFound > 0) resultMsg += ` ${studentNotFound} students were not found in the database.`;
    if (skipped > 0) resultMsg += ` ${skipped} rows were skipped due to missing registration numbers.`;

    res.json({ message: resultMsg, uploaded, skipped, studentNotFound });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error uploading lab experiments" });
  }
});

// Upload Lab Exam Marks (MidModelLab, ModelLab, EndSemLab)
router.post("/upload-lab-exam/:subjectId", verifyToken, upload.single("file"), async (req, res) => {
  try {
    const { subjectId } = req.params;
    const { examType, maxMarks } = req.body;

    if (!["MidModelLab", "ModelLab", "EndSemLab"].includes(examType)) {
      return res.status(400).json({ message: "Invalid lab exam type" });
    }

    const staffSubject = await StaffSubject.findById(subjectId);
    if (!staffSubject) return res.status(404).json({ message: "Staff subject not found" });

    if (!req.file) return res.status(400).json({ message: "No file uploaded" });

    const workbook = XLSX.read(req.file.buffer, { type: "buffer" });
    const worksheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = XLSX.utils.sheet_to_json(worksheet);

    let uploaded = 0;
    let skipped = 0;
    let studentNotFound = 0;

    for (const row of data) {
      // Find the key that looks like a registration number
      const regKey = Object.keys(row).find(k => 
        ["reg no", "reg. no", "registration number", "register number", "register no"].includes(k.toLowerCase().trim())
      );
      let rawRegNo = regKey ? row[regKey] : null;
      
      // Clean registration number: trim spaces and remove leading/trailing single quotes
      const regNo = rawRegNo ? String(rawRegNo).trim().replace(/^'|'$/g, '').trim() : null;
      
      // Find the key that looks like marks
      const marksKey = Object.keys(row).find(k => 
        ["marks", "mark"].includes(k.toLowerCase().trim())
      );
      const marks = marksKey ? parseFloat(row[marksKey] || 0) : 0;

      if (!regNo) {
        skipped++;
        continue;
      }

      const student = await Student.findOne({ 
        regNo: { $regex: new RegExp(`^${regNo}$`, "i") } 
      });

      if (!student) {
        studentNotFound++;
        continue;
      }

      await LabExamMarks.findOneAndUpdate(
        { subjectId, studentId: student._id, examType },
        {
          subjectId,
          studentId: student._id,
          examType,
          marks,
          maxMarks: parseFloat(maxMarks || 100),
          updatedAt: new Date()
        },
        { upsert: true, new: true }
      );
      uploaded++;
    }

    let resultMsg = `Successfully uploaded ${examType} marks for ${uploaded} students.`;
    if (studentNotFound > 0) resultMsg += ` ${studentNotFound} students were not found in the database.`;
    if (skipped > 0) resultMsg += ` ${skipped} rows were skipped due to missing registration numbers.`;

    res.json({ message: resultMsg, uploaded, skipped, studentNotFound });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: `Error uploading ${examType} marks` });
  }
});

// Get Lab Experiment marks for a subject
router.get("/lab-experiments/:subjectId", verifyToken, async (req, res) => {
  try {
    const marks = await LabExperimentMarks.find({ subjectId: req.params.subjectId })
      .populate("studentId", "name regNo");
    res.json(marks);
  } catch (error) {
    res.status(500).json({ message: "Error fetching lab experiments" });
  }
});

// Get Lab Exam marks for a subject
router.get("/lab-exams/:subjectId", verifyToken, async (req, res) => {
  try {
    const marks = await LabExamMarks.find({ subjectId: req.params.subjectId })
      .populate("studentId", "name regNo");
    res.json(marks);
  } catch (error) {
    res.status(500).json({ message: "Error fetching lab exams" });
  }
});

module.exports = router;

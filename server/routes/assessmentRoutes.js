const express = require("express");
const router = express.Router();
const multer = require("multer");
const XLSX = require("xlsx");
const csv = require("csv-parser");
const { Readable } = require("stream");

const Assessment = require("../models/Assessment");
const InternalAbsentee = require("../models/InternalAbsentee");
const Student = require("../models/Student");
const Subject = require("../models/Subject");
const { verifyToken } = require("../middleware/auth");

const upload = multer({ storage: multer.memoryStorage() });

// DISABLED - Upload comprehensive assessment marks (CONFLICTING WITH CAT UPLOAD)
router.post("/upload-assessment-DISABLED/:subjectId", verifyToken, upload.single("file"), async (req, res) => {
  console.log("❌ DISABLED ROUTE HIT - THIS SHOULD NOT HAPPEN");
  res.status(404).json({ message: "This route has been disabled" });
});

// Helper function to process comprehensive assessment (all columns)
async function processComprehensiveAssessment(row, student, subject, uploadedBy) {
  const subjectId = subject._id;
  const studentId = student._id;

  // CAT 1 - Process A1, A2, A3, A4 columns
  const cat1Marks = [
    parseFloat(row.A1 || 0),
    parseFloat(row.A2 || 0),
    parseFloat(row.A3 || 0),
    parseFloat(row.A4 || 0)
  ];
  const cat1Total = cat1Marks.reduce((sum, mark) => sum + mark, 0);
  
  await Assessment.findOneAndUpdate(
    { subjectId, studentId, assessmentType: "CAT1" },
    {
      subjectId,
      studentId,
      assessmentType: "CAT1",
      marksObtained: cat1Total,
      maxMarks: 10, // Assuming max 10 for CAT1
      uploadedBy,
      uploadedAt: new Date()
    },
    { upsert: true, new: true }
  );

  // CAT 2 - Process B5, B6, B7 columns
  const cat2Marks = [
    parseFloat(row.B5 || 0),
    parseFloat(row.B6 || 0),
    parseFloat(row.B7 || 0)
  ];
  const cat2Total = cat2Marks.reduce((sum, mark) => sum + mark, 0);
  
  await Assessment.findOneAndUpdate(
    { subjectId, studentId, assessmentType: "CAT2" },
    {
      subjectId,
      studentId,
      assessmentType: "CAT2",
      marksObtained: cat2Total,
      maxMarks: 15, // Assuming max 15 for CAT2
      uploadedBy,
      uploadedAt: new Date()
    },
    { upsert: true, new: true }
  );

  // SAT - Process C8A, C8B, C9A, C9B, C10A, C10B, C11A, C11B columns
  const satMarks = [
    parseFloat(row.C8A || 0),
    parseFloat(row.C8B || 0),
    parseFloat(row.C9A || 0),
    parseFloat(row.C9B || 0),
    parseFloat(row.C10A || 0),
    parseFloat(row.C10B || 0),
    parseFloat(row.C11A || 0),
    parseFloat(row.C11B || 0)
  ];
  const satTotal = satMarks.reduce((sum, mark) => sum + mark, 0);
  
  await Assessment.findOneAndUpdate(
    { subjectId, studentId, assessmentType: "SAT" },
    {
      subjectId,
      studentId,
      assessmentType: "SAT",
      marksObtained: satTotal,
      maxMarks: 50, // Assuming max 50 for SAT
      uploadedBy,
      uploadedAt: new Date()
    },
    { upsert: true, new: true }
  );

  // Attendance - Process Attendance column
  const attendance = parseFloat(row.Attendance || row.attendance || 0);
  if (attendance > 0) {
    await Assessment.findOneAndUpdate(
      { subjectId, studentId, assessmentType: "Attendance" },
      {
        subjectId,
        studentId,
        assessmentType: "Attendance",
        marksObtained: 0,
        maxMarks: 100,
        attendancePercentage: attendance,
        uploadedBy,
        uploadedAt: new Date()
      },
      { upsert: true, new: true }
    );
  }
}

// Helper function to process single assessment type
async function processSingleAssessment(row, student, subject, assessmentType, uploadedBy) {
  const subjectId = subject._id;
  const studentId = student._id;

  let marksObtained = 0;
  let maxMarks = 100;
  let attendancePercentage = null;

  // Extract marks based on assessment type
  if (assessmentType === "Attendance") {
    attendancePercentage = parseFloat(row.Attendance || row.attendance || row.attendancePercentage || 0);
  } else {
    marksObtained = parseFloat(row.marks || row.Marks || row.marksObtained || row.score || 0);
    maxMarks = parseInt(row.maxMarks || 100);
  }

  const assessmentData = {
    subjectId,
    studentId,
    assessmentType,
    marksObtained,
    maxMarks,
    uploadedBy,
    uploadedAt: new Date()
  };

  if (attendancePercentage !== null) {
    assessmentData.attendancePercentage = attendancePercentage;
  }

  await Assessment.findOneAndUpdate(
    { subjectId, studentId, assessmentType },
    assessmentData,
    { upsert: true, new: true }
  );
}

// Get all assessments for a subject
router.get("/assessments/:subjectId", verifyToken, async (req, res) => {
  try {
    const { subjectId } = req.params;
    const { assessmentType } = req.query;

    const filter = { subjectId };
    if (assessmentType) {
      filter.assessmentType = assessmentType;
    }

    const assessments = await Assessment.find(filter)
      .populate("studentId", "regNo name")
      .populate("uploadedBy", "name email")
      .sort({ "studentId.regNo": 1 });

    res.json(assessments);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching assessments" });
  }
});

// Get student's all assessments for a subject
router.get("/student-assessments/:subjectId/:studentId", verifyToken, async (req, res) => {
  try {
    const { subjectId, studentId } = req.params;

    const assessments = await Assessment.find({ subjectId, studentId })
      .sort({ assessmentType: 1 });

    res.json(assessments);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching student assessments" });
  }
});

module.exports = router;

// Get internal absentees for a subject
router.get("/internal-absentees/:subjectId", verifyToken, async (req, res) => {
  try {
    const { subjectId } = req.params;
    const { examType } = req.query;

    const filter = { subjectId };
    if (examType) {
      filter.examType = examType;
    }

    const absentees = await InternalAbsentee.find(filter)
      .populate("studentId", "regNo name")
      .sort({ regNo: 1 });

    res.json(absentees);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching internal absentees" });
  }
});

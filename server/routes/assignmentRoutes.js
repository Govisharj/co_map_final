const express = require("express");
const router = express.Router();
const multer = require("multer");
const XLSX = require("xlsx");

const AssignmentResult = require("../models/AssignmentResult");
const AssignmentUpload = require("../models/AssignmentUpload");
const Student = require("../models/Student");
const StaffSubject = require("../models/StaffSubject");
const Enrollment = require("../models/Enrollment");
const { verifyToken } = require("../middleware/auth");

const upload = multer({ storage: multer.memoryStorage() });

// Upload assignment marks
router.post("/upload-assignment/:subjectId", verifyToken, upload.single("file"), async (req, res) => {
  try {
    const { subjectId } = req.params;
    const { assignmentNumber } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    if (!assignmentNumber || ![1, 2].includes(parseInt(assignmentNumber))) {
      return res.status(400).json({ message: "Invalid assignment number. Must be 1 or 2." });
    }

    // Fetch subject details
    const subject = await StaffSubject.findById(subjectId);
    if (!subject) {
      return res.status(404).json({ message: "Staff subject not found" });
    }

    // Parse Excel file
    const workbook = XLSX.read(req.file.buffer);
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = XLSX.utils.sheet_to_json(sheet);

    let uploaded = 0;
    let skipped = 0;
    let errors = [];

    console.log(`📊 Processing ${data.length} rows for Assignment ${assignmentNumber}`);

    for (let row of data) {
      try {
        // Extract registration number
        const regNo = (
          row['Register Number'] || 
          row['RegisterNumber'] || 
          row['regNo'] || 
          row['RegNo'] ||
          row['Reg No']
        )?.toString().trim().replace(/'/g, '');

        // Extract marks
        const marks = parseFloat(
          row['Marks'] || 
          row['marks'] || 
          row['Score'] || 
          row['score'] || 
          0
        );

        if (!regNo) {
          skipped++;
          errors.push(`Missing registration number in row`);
          continue;
        }

        if (marks < 0 || marks > 100) {
          skipped++;
          errors.push(`Invalid marks for ${regNo}: ${marks}. Must be between 0 and 100.`);
          continue;
        }

        // Find student
        const student = await Student.findOne({ regNo });
        if (!student) {
          skipped++;
          errors.push(`Student not found: ${regNo}`);
          continue;
        }

        // Check if student is enrolled in this subject
        const enrollment = await Enrollment.findOne({
          subjectId,
          studentId: student._id
        });

        if (!enrollment) {
          skipped++;
          errors.push(`Student ${regNo} not enrolled in this subject`);
          continue;
        }

        // Create or update assignment result
        await AssignmentResult.findOneAndUpdate(
          {
            subjectId,
            studentId: student._id,
            assignmentNumber: parseInt(assignmentNumber)
          },
          {
            subjectId,
            studentId: student._id,
            regNo: student.regNo,
            name: student.name,
            assignmentNumber: parseInt(assignmentNumber),
            marks,
            regulation: subject.regulation,
            department: subject.department,
            academicYear: subject.academicYear,
            yearLevel: subject.yearLevel,
            semester: subject.semester,
            section: subject.section,
            uploadedBy: req.user.id,
            uploadedAt: new Date()
          },
          { upsert: true, new: true }
        );

        uploaded++;
        console.log(`✅ Uploaded Assignment ${assignmentNumber} marks for ${regNo}: ${marks}`);

      } catch (error) {
        skipped++;
        errors.push(`Error processing row: ${error.message}`);
        console.error(`❌ Error processing row:`, error);
      }
    }

    // Create upload history record
    await AssignmentUpload.create({
      subjectId,
      assignmentNumber: parseInt(assignmentNumber),
      subjectCode: subject.subjectCode,
      regulation: subject.regulation,
      department: subject.department,
      academicYear: subject.academicYear,
      yearLevel: subject.yearLevel,
      semester: subject.semester,
      section: subject.section,
      totalStudents: data.length,
      uploadedCount: uploaded,
      skippedCount: skipped,
      fileName: req.file.originalname,
      uploadedBy: req.user.id
    });

    console.log(`\n📈 Summary: ${uploaded} uploaded, ${skipped} skipped out of ${data.length} total`);

    res.json({
      message: `Assignment ${assignmentNumber} marks uploaded successfully`,
      uploaded,
      skipped,
      total: data.length,
      details: errors.length > 0 ? errors.slice(0, 10) : undefined
    });

  } catch (error) {
    console.error("❌ Error uploading assignment marks:", error);
    res.status(500).json({ message: "Error uploading assignment marks", error: error.message });
  }
});

// Get assignment marks for a subject
router.get("/assignment-marks/:subjectId", verifyToken, async (req, res) => {
  try {
    const { subjectId } = req.params;
    const { assignmentNumber } = req.query;

    const filter = { subjectId };
    if (assignmentNumber) {
      filter.assignmentNumber = parseInt(assignmentNumber);
    }

    const results = await AssignmentResult.find(filter)
      .populate("studentId", "regNo name")
      .sort({ regNo: 1 });

    res.json(results);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching assignment marks" });
  }
});

// Get assignment upload history
router.get("/assignment-uploads/:subjectId", verifyToken, async (req, res) => {
  try {
    const { subjectId } = req.params;

    const uploads = await AssignmentUpload.find({ subjectId })
      .populate("uploadedBy", "name email")
      .sort({ uploadedAt: -1 });

    res.json(uploads);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching upload history" });
  }
});

module.exports = router;

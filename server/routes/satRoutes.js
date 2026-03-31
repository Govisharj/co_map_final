const express = require("express");
const router = express.Router();
const multer = require("multer");
const XLSX = require("xlsx");

const SATMarks = require("../models/SATMarks");
const COMapping = require("../models/COMapping");
const InternalAbsentee = require("../models/InternalAbsentee");
const Student = require("../models/Student");
const StaffSubject = require("../models/StaffSubject");
const RegulationQuestionTemplate = require("../models/RegulationQuestionTemplate");
const {
  flattenQuestionNumbers,
  normalizeCOMappingForSave
} = require("../utils/regulationQuestionTemplate");
const { verifyToken } = require("../middleware/auth");

const upload = multer({ storage: multer.memoryStorage() });

console.log("🚀 SAT Routes loaded successfully!");

// Get question count based on regulation
function getQuestionCount(regulation) {
  const regYear = regulation.match(/\d+/)?.[0];
  if (!regYear) return 5;
  
  const year = parseInt(regYear);
  if (year >= 2023) return 6;
  return 5;
}

// Create or update CO mapping for SAT
router.post("/sat-co-mapping/:subjectId", verifyToken, async (req, res) => {
  try {
    const { subjectId } = req.params;
    const { mapping, coCount } = req.body;

    // Fetch staff subject
    const staffSubject = await StaffSubject.findById(subjectId);
    if (!staffSubject) {
      return res.status(404).json({ message: "Staff subject not found" });
    }

    console.log(`🔍 Looking for SAT template with regulation: ${staffSubject.regulation}`);
    
    const template = await RegulationQuestionTemplate.findOne({
      regulation: staffSubject.regulation,
      examType: "CAT"
    });
    
    console.log(`📋 SAT Template search result:`, template ? 'Found' : 'Not found');
    if (!template) {
      // Let's see what templates exist
      const allTemplates = await RegulationQuestionTemplate.find({});
      console.log(`📋 Available templates for SAT:`, allTemplates.map(t => ({ regulation: t.regulation, examType: t.examType })));
    }
    
    const expectedNums = flattenQuestionNumbers(template);
    const fallbackCount = getQuestionCount(staffSubject.regulation);
    const questionCount = expectedNums.length || fallbackCount;
    const expected =
      expectedNums.length > 0
        ? expectedNums
        : Array.from({ length: fallbackCount }, (_, i) => i + 1);

    if (!mapping || typeof mapping !== "object") {
      return res.status(400).json({ message: "Invalid mapping format" });
    }

    const normalized = normalizeCOMappingForSave(mapping, expected);
    if (!normalized.ok) {
      return res.status(400).json({ message: normalized.message });
    }

    // Create or update CO mapping
    const coMapping = await COMapping.findOneAndUpdate(
      {
        subjectId,
        examType: "SAT",
        regulation: staffSubject.regulation,
        academicYear: staffSubject.academicYear,
        section: staffSubject.section
      },
      {
        subjectId,
        examType: "SAT",
        regulation: staffSubject.regulation,
        department: staffSubject.department,
        academicYear: staffSubject.academicYear,
        yearLevel: staffSubject.yearLevel,
        section: staffSubject.section,
        questionCount,
        coCount: coCount || 5,
        mapping: normalized.mapping,
        createdBy: req.user.id,
        updatedAt: new Date()
      },
      { upsert: true, new: true }
    );

    res.json({
      message: "CO mapping saved successfully",
      mapping: coMapping
    });

  } catch (error) {
    console.error("❌ Error saving CO mapping:", error);
    res.status(500).json({ message: "Error saving CO mapping", error: error.message });
  }
});

// Get CO mapping for SAT
router.get("/sat-co-mapping/:subjectId", verifyToken, async (req, res) => {
  try {
    const { subjectId } = req.params;

    const staffSubject = await StaffSubject.findById(subjectId);
    if (!staffSubject) {
      return res.status(404).json({ message: "Staff subject not found" });
    }

    const coMapping = await COMapping.findOne({
      subjectId,
      examType: "SAT",
      regulation: staffSubject.regulation,
      academicYear: staffSubject.academicYear,
      section: staffSubject.section
    });

    if (!coMapping) {
      const template = await RegulationQuestionTemplate.findOne({
        regulation: staffSubject.regulation,
        examType: "CAT"
      });
      const fromTemplate = flattenQuestionNumbers(template);
      const questionCount =
        fromTemplate.length || getQuestionCount(staffSubject.regulation);
      return res.json({
        exists: false,
        questionCount,
        regulation: staffSubject.regulation
      });
    }

    res.json({
      exists: true,
      mapping: coMapping
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching CO mapping" });
  }
});

// Test route to verify SAT routes are working
router.get("/sat-test", (req, res) => {
  console.log("🧪 SAT test route hit!");
  res.json({ message: "SAT routes are working!", timestamp: new Date().toISOString() });
});

// Upload SAT marks - NEW VERSION
router.post("/upload-sat/:subjectId", verifyToken, upload.single("file"), async (req, res) => {
  try {
    const { subjectId } = req.params;
    const { teacherName } = req.body;

    console.log(`🚀 NEW SAT UPLOAD STARTED for subject: ${subjectId}`);

    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    // Fetch staff subject
    const staffSubject = await StaffSubject.findById(subjectId);
    if (!staffSubject) {
      return res.status(404).json({ message: "Staff subject not found" });
    }

    console.log(`📚 Subject found: ${staffSubject.subjectCode} - ${staffSubject.subjectName} (Section ${staffSubject.section})`);

    // Check if CO mapping exists
    const coMapping = await COMapping.findOne({
      subjectId,
      examType: "SAT",
      regulation: staffSubject.regulation,
      academicYear: staffSubject.academicYear,
      section: staffSubject.section
    });

    if (!coMapping) {
      return res.status(400).json({ 
        message: "CO mapping not found. Please create CO mapping first." 
      });
    }

    console.log(`✅ CO mapping found for SAT`);

    // Parse Excel file
    const workbook = XLSX.read(req.file.buffer);
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = XLSX.utils.sheet_to_json(sheet);

    let uploaded = 0;
    let skipped = 0;
    let errors = [];

    console.log(`📊 Processing ${data.length} rows for SAT marks`);
    console.log(`📋 Sample row:`, data[0]);
    console.log(`📋 Column headers:`, Object.keys(data[0] || {}));

    for (let row of data) {
      try {
        // Extract student name (primary identifier for SAT)
        const studentName = (
          row['Student Name'] || 
          row['Student_Name'] || 
          row['Name'] || 
          row['name'] ||
          row['STUDENT NAME']
        )?.toString().trim();

        // Extract total
        const total = parseFloat(row['TOTAL'] || row['Total'] || row['total'] || 0);

        console.log(`🔍 Processing row for: ${studentName}, total: ${total}`);

        if (!studentName) {
          skipped++;
          errors.push(`Missing student name in row`);
          console.log(`❌ Skipped: Missing student name`);
          continue;
        }

        // Find student by name (since SAT uses names, not reg numbers)
        const student = await Student.findOne({ 
          name: { $regex: new RegExp(studentName, 'i') } // Case-insensitive search
        });
        
        if (!student) {
          skipped++;
          errors.push(`Student not found: ${studentName}`);
          console.log(`❌ Skipped: Student not found - ${studentName}`);
          continue;
        }

        console.log(`✅ Student found: ${student.name} (${student.regNo})`);

        // Extract question marks for SAT format (A1-A4, B5-B7, C8A-C11B)
        const questionMarks = {
          a1: parseFloat(row['A1'] || -1),
          a2: parseFloat(row['A2'] || -1),
          a3: parseFloat(row['A3'] || -1),
          a4: parseFloat(row['A4'] || -1),
          b5: parseFloat(row['B5'] || -1),
          b6: parseFloat(row['B6'] || -1),
          b7: parseFloat(row['B7'] || -1),
          c8a: parseFloat(row['C8A'] || -1),
          c8b: parseFloat(row['C8B'] || -1),
          c9a: parseFloat(row['C9A'] || -1),
          c9b: parseFloat(row['C9B'] || -1),
          c10a: parseFloat(row['C10A'] || -1),
          c10b: parseFloat(row['C10B'] || -1),
          c11a: parseFloat(row['C11A'] || -1),
          c11b: parseFloat(row['C11B'] || -1)
        };

        // Check if student is absent (all marks = -1 and total = -1)
        const isAbsent = total === -1 && Object.values(questionMarks).every(m => m === -1);

        console.log(`✅ Processing SAT marks for ${studentName}: ${total} (isAbsent: ${isAbsent})`);

        // Create or update SAT marks
        const satMarkRecord = await SATMarks.findOneAndUpdate(
          {
            subjectId,
            studentId: student._id
          },
          {
            subjectId,
            studentId: student._id,
            regNo: student.regNo,
            name: studentName,
            regulation: staffSubject.regulation,
            department: staffSubject.department,
            academicYear: staffSubject.academicYear,
            yearLevel: staffSubject.yearLevel,
            section: staffSubject.section,
            teacherName: teacherName || req.user.name,
            ...questionMarks, // Store individual question marks
            total,
            attendance: isAbsent ? 0 : 1,
            uploadedBy: req.user.id,
            uploadedAt: new Date()
          },
          { upsert: true, new: true }
        );

        uploaded++;
        console.log(`✅ Successfully uploaded SAT marks for ${studentName}: ${total} (Record ID: ${satMarkRecord._id})`);

      } catch (error) {
        skipped++;
        errors.push(`Error processing ${studentName || 'unknown student'}: ${error.message}`);
        console.error(`❌ Error processing row for ${studentName}:`, error);
      }
    }

    console.log(`\n📈 NEW SAT Upload Summary: ${uploaded} uploaded, ${skipped} skipped out of ${data.length} total`);

    res.json({
      message: "SAT marks uploaded successfully",
      uploaded,
      skipped,
      total: data.length,
      details: errors.length > 0 ? errors.slice(0, 10) : undefined,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error("❌ Error uploading SAT marks:", error);
    res.status(500).json({ message: "Error uploading SAT marks", error: error.message });
  }
});

// Get SAT marks for a subject
router.get("/sat-marks/:subjectId", verifyToken, async (req, res) => {
  try {
    const { subjectId } = req.params;

    const marks = await SATMarks.find({ subjectId })
      .populate("studentId", "regNo name")
      .sort({ regNo: 1 });

    res.json(marks);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching SAT marks" });
  }
});

module.exports = router;

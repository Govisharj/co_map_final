const express = require("express");
const router = express.Router();
const multer = require("multer");
const XLSX = require("xlsx");

const EndSemResult = require("../models/EndSemResult");
const EndSemCOMapping = require("../models/EndSemCOMapping");
const RegulationQuestionTemplate = require("../models/RegulationQuestionTemplate");
const {
  flattenQuestionNumbers,
  normalizeCOMappingForSave
} = require("../utils/regulationQuestionTemplate");
const EndSemUpload = require("../models/EndSemUpload");
const Student = require("../models/Student");
const StaffSubject = require("../models/StaffSubject");
const Enrollment = require("../models/Enrollment");
const { verifyToken } = require("../middleware/auth");

const upload = multer({ storage: multer.memoryStorage() });

// Create or update CO mapping for End Semester
router.post("/endsem-co-mapping/:subjectId", verifyToken, async (req, res) => {
  console.log("💾 EndSem CO Mapping Save Request!");
  try {
    const { subjectId } = req.params;
    const { mapping, coCount } = req.body;

    // Fetch staff subject
    const staffSubject = await StaffSubject.findById(subjectId);
    if (!staffSubject) {
      return res.status(404).json({ message: "Staff subject not found" });
    }

    // Validate CO count
    if (!coCount || coCount < 1 || coCount > 6) {
      return res.status(400).json({ message: "CO count must be between 1 and 6" });
    }

    // Validate mapping (all questions from regulation template)
    if (!mapping || typeof mapping !== 'object') {
      return res.status(400).json({ message: "Invalid mapping format" });
    }

    const template = await RegulationQuestionTemplate.findOne({
      regulation: staffSubject.regulation,
      examType: "ENDSEM"
    });
    const expected = flattenQuestionNumbers(template);
    if (!expected.length) {
      return res.status(400).json({
        message:
          "No End Semester question template for this regulation. Ask admin to create one under Question Templates."
      });
    }
    const normalized = normalizeCOMappingForSave(mapping, expected);
    if (!normalized.ok) {
      return res.status(400).json({ message: normalized.message });
    }

    // Create or update CO mapping
    const coMapping = await EndSemCOMapping.findOneAndUpdate(
      {
        subjectId,
        regulation: staffSubject.regulation,
        academicYear: staffSubject.academicYear,
        section: staffSubject.section
      },
      {
        subjectId,
        regulation: staffSubject.regulation,
        department: staffSubject.department,
        academicYear: staffSubject.academicYear,
        yearLevel: staffSubject.yearLevel,
        section: staffSubject.section,
        coCount,
        mapping: normalized.mapping,
        createdBy: req.user.id,
        updatedAt: new Date()
      },
      { upsert: true, new: true }
    );

    res.json({
      message: "End Semester CO mapping saved successfully",
      mapping: coMapping
    });

  } catch (error) {
    console.error("❌ Error saving End Semester CO mapping:", error);
    res.status(500).json({ message: "Error saving CO mapping", error: error.message });
  }
});

// Get CO mapping for End Semester
router.get("/endsem-co-mapping/:subjectId", verifyToken, async (req, res) => {
  console.log("🎯 EndSem CO Mapping GET Request!");
  try {
    const { subjectId } = req.params;
    
    console.log(`🔍 EndSem CO Mapping Request:`);
    console.log(`   SubjectId: ${subjectId}`);
    console.log(`   User: ${req.user.email} (${req.user.role})`);

    const staffSubject = await StaffSubject.findById(subjectId);
    console.log(`   StaffSubject found: ${staffSubject ? 'YES' : 'NO'}`);
    
    if (!staffSubject) {
      console.log(`❌ StaffSubject not found for ID: ${subjectId}`);
      return res.status(404).json({ message: "Staff subject not found" });
    }

    console.log(`   Subject: ${staffSubject.subjectCode} - ${staffSubject.subjectName} (Section ${staffSubject.section})`);

    const coMapping = await EndSemCOMapping.findOne({
      subjectId,
      regulation: staffSubject.regulation,
      academicYear: staffSubject.academicYear,
      section: staffSubject.section
    });

    console.log(`   CO Mapping found: ${coMapping ? 'YES' : 'NO'}`);

    if (!coMapping) {
      return res.json({
        exists: false,
        regulation: staffSubject.regulation
      });
    }

    res.json({
      exists: true,
      mapping: coMapping
    });

  } catch (error) {
    console.error("❌ Error fetching EndSem CO mapping:", error);
    res.status(500).json({ message: "Error fetching CO mapping" });
  }
});

// Test endpoint to check if routes are working
router.get("/test-endsem", (req, res) => {
  console.log("🧪 TEST ENDPOINT HIT!");
  res.json({ message: "EndSem routes are working!" });
});

// Upload End Semester marks
router.post("/upload-endsem/:subjectId", verifyToken, upload.single("file"), async (req, res) => {
  console.log("\n" + "=".repeat(80));
  console.log("📤 ENDSEM UPLOAD REQUEST RECEIVED!");
  console.log("=".repeat(80));
  console.log(`🆔 Subject ID: ${req.params.subjectId}`);
  console.log(`👤 User: ${req.user.email} (${req.user.role})`);
  console.log(`📁 File: ${req.file ? req.file.originalname : 'NO FILE'}`);
  
  try {
    const { subjectId } = req.params;

    if (!req.file) {
      console.log("❌ No file uploaded");
      return res.status(400).json({ message: "No file uploaded" });
    }

    // Fetch staff subject
    const staffSubject = await StaffSubject.findById(subjectId);
    if (!staffSubject) {
      console.log("❌ Staff subject not found");
      return res.status(404).json({ message: "Staff subject not found" });
    }

    console.log(`✅ Found subject: ${staffSubject.subjectCode} - ${staffSubject.subjectName}`);

    // Check if CO mapping exists
    const coMapping = await EndSemCOMapping.findOne({
      subjectId,
      regulation: staffSubject.regulation,
      academicYear: staffSubject.academicYear,
      section: staffSubject.section
    });

    if (!coMapping) {
      console.log("❌ CO mapping not found");
      return res.status(400).json({ 
        message: "CO mapping not found. Please create CO mapping first." 
      });
    }

    console.log("✅ CO mapping found");

    // Parse Excel file
    const workbook = XLSX.read(req.file.buffer);
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = XLSX.utils.sheet_to_json(sheet);

    let uploaded = 0;
    let skipped = 0;
    let absentCount = 0;
    let errors = [];

    console.log(`📊 Processing ${data.length} rows for End Semester marks`);
    
    // Debug: Show first row structure
    if (data.length > 0) {
      console.log(`🔍 First row structure:`, Object.keys(data[0]));
      console.log(`🔍 First row data:`, data[0]);
    }

    for (let row of data) {
      try {
        // Extract registration number - handle quotes and different formats
        let regNo = (
          row['Register No'] || 
          row['RegisterNo'] || 
          row['regNo'] || 
          row['RegNo'] ||
          row['Reg No']
        );
        
        if (regNo) {
          regNo = regNo.toString().trim().replace(/'/g, '').replace(/"/g, '');
        }

        // Extract student name
        const studentName = (
          row['Name'] || 
          row['name'] ||
          row['Student Name']
        )?.toString().trim();

        console.log(`🔍 Processing row: RegNo="${regNo}", Name="${studentName}"`);

        if (!regNo) {
          skipped++;
          errors.push(`Missing registration number in row`);
          console.log(`❌ Skipped: Missing regNo`);
          continue;
        }

        // Find student
        const student = await Student.findOne({ regNo });
        console.log(`🔍 Student lookup for "${regNo}": ${student ? 'FOUND' : 'NOT FOUND'}`);
        if (!student) {
          skipped++;
          errors.push(`Student not found: ${regNo}`);
          console.log(`❌ Skipped: Student not found - ${regNo}`);
          continue;
        }

        // Check if student is enrolled in this staff subject
        const enrollment = await Enrollment.findOne({
          subjectId: subjectId,
          studentId: student._id
        });
        console.log(`🔍 Enrollment check for ${regNo}: ${enrollment ? 'ENROLLED' : 'NOT ENROLLED'}`);

        if (!enrollment) {
          skipped++;
          errors.push(`Student ${regNo} not enrolled in this subject`);
          console.log(`❌ Skipped: Not enrolled - ${regNo}`);
          continue;
        }

        // Extract marks for all 20 questions
        // Part A: Q1-Q5 (2 marks each)
        const partA = [
          parseFloat(row["A1"] ?? -1),
          parseFloat(row["A2"] ?? -1),
          parseFloat(row["A3"] ?? -1),
          parseFloat(row["A4"] ?? -1),
          parseFloat(row["A5"] ?? -1)
        ];

        // Part B: Q6-Q10 (6 marks each)
        const partB = [
          parseFloat(row["B6"] ?? -1),
          parseFloat(row["B7"] ?? -1),
          parseFloat(row["B8"] ?? -1),
          parseFloat(row["B9"] ?? -1),
          parseFloat(row["B10"] ?? -1)
        ];

        // Part C: Q11-Q20 (12 marks each, either/or questions)
        const partC = [];
        for (let i = 11; i <= 20; i++) {
          const a = row[`C${i}A`];
          const b = row[`C${i}B`];
          partC.push({
            q: i,
            a: a !== undefined && a !== "" ? parseFloat(a) : -1,
            b: b !== undefined && b !== "" ? parseFloat(b) : -1
          });
        }

        // Calculate total
        const total = 
          partA.reduce((s, m) => s + m, 0) +
          partB.reduce((s, m) => s + m, 0) +
          partC.reduce((s, q) => s + (q.a + q.b), 0);

        // Check if student is absent
        // All questions = -1 and total = -30
        const allMarks = [...partA, ...partB, ...partC.flatMap(q => [q.a, q.b])];
        const isAbsent = total === -30 && allMarks.every(m => m === -1);

        if (isAbsent) {
          absentCount++;
        }

        // Create or update End Semester result
        await EndSemResult.findOneAndUpdate(
          {
            subjectId,
            studentId: student._id
          },
          {
            subjectId,
            studentId: student._id,
            regNo: student.regNo,
            name: studentName || student.name,
            regulation: staffSubject.regulation,
            department: staffSubject.department,
            academicYear: staffSubject.academicYear,
            yearLevel: staffSubject.yearLevel,
            semester: staffSubject.semester,
            section: staffSubject.section,
            partA,
            partB,
            partC,
            total,
            attendance: isAbsent ? 0 : 1,
            uploadedBy: req.user.id,
            uploadedAt: new Date()
          },
          { upsert: true, new: true }
        );

        uploaded++;
        console.log(`✅ Uploaded End Semester marks for ${regNo}: ${total}`);

      } catch (error) {
        skipped++;
        errors.push(`Error processing row: ${error.message}`);
        console.error(`❌ Error processing row:`, error);
      }
    }

    console.log(`\n📈 Summary: ${uploaded} uploaded, ${absentCount} absent, ${skipped} skipped out of ${data.length} total`);

    res.json({
      message: "End Semester marks uploaded successfully",
      uploaded,
      absent: absentCount,
      skipped,
      total: data.length,
      details: errors.length > 0 ? errors.slice(0, 10) : undefined
    });

  } catch (error) {
    console.error("❌ Error uploading End Semester marks:", error);
    res.status(500).json({ message: "Error uploading End Semester marks", error: error.message });
  }
});

// Get End Semester marks for a subject
router.get("/endsem-marks/:subjectId", verifyToken, async (req, res) => {
  try {
    const { subjectId } = req.params;
    console.log(`📊 Fetching EndSem marks for subject: ${subjectId}`);

    const marks = await EndSemResult.find({ subjectId })
      .sort({ regNo: 1 });

    console.log(`✅ Found ${marks.length} EndSem results`);
    
    // Transform the data to match what ViewMarks expects
    const transformedMarks = marks.map(mark => ({
      _id: mark._id,
      studentId: mark.studentId, // This should be the ObjectId
      regNo: mark.regNo,
      name: mark.name,
      total: mark.total,
      partA: mark.partA,
      partB: mark.partB,
      partC: mark.partC,
      attendance: mark.attendance
    }));

    console.log(`🔍 Sample transformed mark:`, transformedMarks[0]);
    res.json(transformedMarks);

  } catch (error) {
    console.error("❌ Error fetching EndSem marks:", error);
    res.status(500).json({ message: "Error fetching End Semester marks" });
  }
});

// Get End Semester upload history
router.get("/endsem-uploads/:subjectId", verifyToken, async (req, res) => {
  try {
    const { subjectId } = req.params;

    const uploads = await EndSemUpload.find({ subjectId })
      .populate("uploadedBy", "name email")
      .sort({ uploadedAt: -1 });

    res.json(uploads);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching upload history" });
  }
});

module.exports = router;

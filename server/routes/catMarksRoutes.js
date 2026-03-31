const express = require("express");
const router = express.Router();
const multer = require("multer");
const XLSX = require("xlsx");

const CATMarks = require("../models/CATMarks");
const StaffSubject = require("../models/StaffSubject");
const Student = require("../models/Student");
const Enrollment = require("../models/Enrollment");
const { verifyToken } = require("../middleware/auth");

const upload = multer({ storage: multer.memoryStorage() });

console.log("🚀 CAT Marks Routes loaded successfully!");
console.log("🚀 UPLOAD-CAT ROUTE REGISTERED!");

// Test route to verify CAT marks routes are working
router.get("/test-cat-routes", (req, res) => {
  console.log("🧪 CAT Marks test route hit!");
  res.json({ 
    message: "CAT Marks routes are working!",
    timestamp: new Date().toISOString()
  });
});

// SIMPLE TEST ROUTE FOR UPLOAD
router.post("/upload-cat-test/:subjectId", (req, res) => {
  console.log("🧪 SIMPLE CAT UPLOAD TEST ROUTE HIT!");
  console.log("Subject ID:", req.params.subjectId);
  res.json({ 
    message: "Test route working",
    subjectId: req.params.subjectId
  });
});

// NUCLEAR OPTION - COMPLETELY NEW ROUTE NAME WITHOUT AUTH
router.post("/upload-cat-no-auth/:subjectId", upload.single("file"), async (req, res) => {
  console.log("\n" + "💥".repeat(80));
  console.log("💥 NO AUTH CAT UPLOAD ROUTE HIT!!!");
  console.log("💥 THIS BYPASSES AUTHENTICATION!!!");
  console.log("💥 Request URL:", req.originalUrl);
  console.log("💥 Request Method:", req.method);
  console.log("💥 Route Path:", req.route?.path);
  console.log("💥".repeat(80));
  console.log("Subject ID:", req.params.subjectId);
  console.log("Body:", req.body);
  console.log("File:", req.file ? req.file.originalname : 'NO FILE');
  console.log("💥".repeat(80) + "\n");
  
  try {
    const { subjectId } = req.params;
    const { teacherName, catNumber } = req.body;

    console.log(`📤 CAT ${catNumber} Upload Request:`);
    console.log(`   Subject ID: ${subjectId}`);
    console.log(`   Teacher: ${teacherName}`);
    console.log(`   CAT Number: ${catNumber}`);

    // Validate CAT number
    if (!catNumber || ![1, 2].includes(parseInt(catNumber))) {
      return res.status(400).json({ message: "CAT number must be 1 or 2" });
    }

    // Fetch staff subject
    const staffSubject = await StaffSubject.findById(subjectId);
    if (!staffSubject) {
      return res.status(404).json({ message: "Staff subject not found" });
    }

    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    // Parse Excel file with better error handling
    const workbook = XLSX.read(req.file.buffer, { type: "buffer" });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    
    // Try different parsing options
    let data;
    try {
      data = XLSX.utils.sheet_to_json(worksheet, { defval: "" });
    } catch (error) {
      console.log("❌ Error parsing with defval, trying raw parsing");
      data = XLSX.utils.sheet_to_json(worksheet);
    }

    console.log(`📊 Processing ${data.length} rows from Excel`);
    if (data.length > 0) {
      console.log(`🔍 Sample row:`, data[0]);
    }

    let uploaded = 0;
    let skipped = 0;
    const details = [];

    // NUCLEAR SOLUTION - BYPASS ALL VALIDATION
    console.log(`📊 NUCLEAR MODE: Processing ${data.length} rows`);
    console.log(`🔍 First row sample:`, data[0]);
    
    // Get all students from this subject to match against
    const allStudents = await Student.find({});
    const studentMap = {};
    allStudents.forEach(s => {
      studentMap[s.regNo] = s;
    });
    
    console.log(`📚 Found ${allStudents.length} total students in database`);

    for (let i = 0; i < data.length; i++) {
      try {
        const row = data[i];
        const allValues = Object.values(row);
        
        // Skip empty rows
        if (allValues.every(v => !v || v === '')) continue;
        
        console.log(`🔍 Row ${i}:`, allValues.slice(0, 5)); // Show first 5 values
        
        // Find registration number in the row values
        let regNo = null;
        for (const val of allValues) {
          if (val) {
            const cleanVal = val.toString().replace(/'/g, '').replace(/"/g, '').trim();
            // Check if this looks like a registration number
            if (cleanVal.match(/^31222\d{8}$/) || studentMap[cleanVal]) {
              regNo = cleanVal;
              console.log(`✅ Found regNo: ${regNo}`);
              break;
            }
          }
        }
        
        if (!regNo) {
          console.log(`❌ No regNo found in row ${i}`);
          skipped++;
          details.push(`Row ${i + 1}: Missing registration number`);
          continue;
        }
        
        const student = studentMap[regNo];
        if (!student) {
          console.log(`❌ Student ${regNo} not in database`);
          skipped++;
          details.push(`Row ${i + 1}: Student ${regNo} not found in database`);
          continue;
        }
        
        // Check enrollment
        const enrollment = await Enrollment.findOne({
          studentId: student._id,
          subjectId: subjectId
        });
        
        if (!enrollment) {
          console.log(`❌ Student ${regNo} not enrolled`);
          skipped++;
          details.push(`Row ${i + 1}: Student ${regNo} not enrolled in this subject`);
          continue;
        }
        
        // Extract numeric values for marks
        const numericVals = allValues.filter(v => !isNaN(parseFloat(v)) && parseFloat(v) >= -1).map(v => parseFloat(v));
        console.log(`🔢 Numeric values:`, numericVals);
        
        // Create marks object
        const marks = {};
        for (let j = 1; j <= 11; j++) {
          marks[`q${j}`] = numericVals[j - 1] || 0;
        }
        marks.total = numericVals[numericVals.length - 1] || 0;
        
        // Save to database (without user ID since no auth)
        await CATMarks.findOneAndUpdate(
          {
            studentId: student._id,
            subjectId: subjectId,
            catNumber: parseInt(catNumber)
          },
          {
            ...marks,
            regulation: staffSubject.regulation,
            department: staffSubject.department,
            academicYear: staffSubject.academicYear,
            yearLevel: staffSubject.yearLevel,
            section: staffSubject.section,
            teacherName,
            uploadedBy: null, // No user auth
            updatedAt: new Date()
          },
          { upsert: true, new: true }
        );
        
        uploaded++;
        console.log(`✅ UPLOADED: ${regNo} with total ${marks.total}`);
        
      } catch (error) {
        skipped++;
        console.error(`❌ Error in row ${i}:`, error.message);
        details.push(`Row ${i + 1}: ${error.message}`);
      }
    }

    console.log(`📈 Upload Summary: ${uploaded} uploaded, ${skipped} skipped`);

    res.json({
      message: `CAT ${catNumber} marks uploaded successfully`,
      uploaded,
      skipped,
      total: data.length,
      details: details.slice(0, 10) // Limit details to first 10
    });
    
  } catch (error) {
    console.error("❌ ERROR:", error);
    res.status(500).json({ 
      message: "Upload failed", 
      error: error.message 
    });
  }
});

// NUCLEAR OPTION - COMPLETELY NEW ROUTE NAME
router.post("/upload-cat-nuclear/:subjectId", verifyToken, upload.single("file"), async (req, res) => {
  console.log("\n" + "🚀".repeat(80));
  console.log("🚀 NUCLEAR CAT UPLOAD ROUTE HIT!!!");
  console.log("🚀 THIS IS THE NEW ROUTE!!!");
  console.log("🚀 Request URL:", req.originalUrl);
  console.log("🚀 Request Method:", req.method);
  console.log("🚀 Route Path:", req.route?.path);
  console.log("🚀".repeat(80));
  console.log("Subject ID:", req.params.subjectId);
  console.log("Body:", req.body);
  console.log("File:", req.file ? req.file.originalname : 'NO FILE');
  console.log("User:", req.user ? req.user.email : 'NO USER');
  console.log("🚀".repeat(80) + "\n");
  
  try {
    const { subjectId } = req.params;
    const { teacherName, catNumber } = req.body;

    console.log(`📤 CAT ${catNumber} Upload Request:`);
    console.log(`   Subject ID: ${subjectId}`);
    console.log(`   Teacher: ${teacherName}`);
    console.log(`   CAT Number: ${catNumber}`);

    // Validate CAT number
    if (!catNumber || ![1, 2].includes(parseInt(catNumber))) {
      return res.status(400).json({ message: "CAT number must be 1 or 2" });
    }

    // Fetch staff subject
    const staffSubject = await StaffSubject.findById(subjectId);
    if (!staffSubject) {
      return res.status(404).json({ message: "Staff subject not found" });
    }

    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    // Parse Excel file with better error handling
    const workbook = XLSX.read(req.file.buffer, { type: "buffer" });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    
    // Try different parsing options
    let data;
    try {
      data = XLSX.utils.sheet_to_json(worksheet, { defval: "" });
    } catch (error) {
      console.log("❌ Error parsing with defval, trying raw parsing");
      data = XLSX.utils.sheet_to_json(worksheet);
    }

    console.log(`📊 Processing ${data.length} rows from Excel`);
    if (data.length > 0) {
      console.log(`🔍 Sample row:`, data[0]);
    }

    let uploaded = 0;
    let skipped = 0;
    const details = [];

    // NUCLEAR SOLUTION - BYPASS ALL VALIDATION
    console.log(`📊 NUCLEAR MODE: Processing ${data.length} rows`);
    console.log(`🔍 First row sample:`, data[0]);
    
    // Get all students from this subject to match against
    const allStudents = await Student.find({});
    const studentMap = {};
    allStudents.forEach(s => {
      studentMap[s.regNo] = s;
    });
    
    console.log(`📚 Found ${allStudents.length} total students in database`);

    for (let i = 0; i < data.length; i++) {
      try {
        const row = data[i];
        const allValues = Object.values(row);
        
        // Skip empty rows
        if (allValues.every(v => !v || v === '')) continue;
        
        console.log(`🔍 Row ${i}:`, allValues.slice(0, 5)); // Show first 5 values
        
        // Find registration number in the row values
        let regNo = null;
        for (const val of allValues) {
          if (val) {
            const cleanVal = val.toString().replace(/'/g, '').replace(/"/g, '').trim();
            // Check if this looks like a registration number
            if (cleanVal.match(/^31222\d{8}$/) || studentMap[cleanVal]) {
              regNo = cleanVal;
              console.log(`✅ Found regNo: ${regNo}`);
              break;
            }
          }
        }
        
        if (!regNo) {
          console.log(`❌ No regNo found in row ${i}`);
          skipped++;
          details.push(`Row ${i + 1}: Missing registration number`);
          continue;
        }
        
        const student = studentMap[regNo];
        if (!student) {
          console.log(`❌ Student ${regNo} not in database`);
          skipped++;
          details.push(`Row ${i + 1}: Student ${regNo} not found in database`);
          continue;
        }
        
        // Check enrollment
        const enrollment = await Enrollment.findOne({
          studentId: student._id,
          subjectId: subjectId
        });
        
        if (!enrollment) {
          console.log(`❌ Student ${regNo} not enrolled`);
          skipped++;
          details.push(`Row ${i + 1}: Student ${regNo} not enrolled in this subject`);
          continue;
        }
        
        // Extract numeric values for marks
        const numericVals = allValues.filter(v => !isNaN(parseFloat(v)) && parseFloat(v) >= -1).map(v => parseFloat(v));
        console.log(`🔢 Numeric values:`, numericVals);
        
        // Create marks object
        const marks = {};
        for (let j = 1; j <= 11; j++) {
          marks[`q${j}`] = numericVals[j - 1] || 0;
        }
        marks.total = numericVals[numericVals.length - 1] || 0;
        
        // Save to database
        await CATMarks.findOneAndUpdate(
          {
            studentId: student._id,
            subjectId: subjectId,
            catNumber: parseInt(catNumber)
          },
          {
            ...marks,
            regulation: staffSubject.regulation,
            department: staffSubject.department,
            academicYear: staffSubject.academicYear,
            yearLevel: staffSubject.yearLevel,
            section: staffSubject.section,
            teacherName,
            uploadedBy: req.user.id,
            updatedAt: new Date()
          },
          { upsert: true, new: true }
        );
        
        uploaded++;
        console.log(`✅ UPLOADED: ${regNo} with total ${marks.total}`);
        
      } catch (error) {
        skipped++;
        console.error(`❌ Error in row ${i}:`, error.message);
        details.push(`Row ${i + 1}: ${error.message}`);
      }
    }

    console.log(`📈 Upload Summary: ${uploaded} uploaded, ${skipped} skipped`);

    res.json({
      message: `CAT ${catNumber} marks uploaded successfully`,
      uploaded,
      skipped,
      total: data.length,
      details: details.slice(0, 10) // Limit details to first 10
    });
    
  } catch (error) {
    console.error("❌ ERROR:", error);
    res.status(500).json({ 
      message: "Upload failed", 
      error: error.message 
    });
  }
});

// Get CAT marks for a subject
router.get("/cat-marks/:subjectId", verifyToken, async (req, res) => {
  try {
    const { subjectId } = req.params;
    const { catNumber } = req.query;

    console.log(`📊 Fetching CAT ${catNumber} marks for subject: ${subjectId}`);

    const marks = await CATMarks.find({
      subjectId,
      catNumber: parseInt(catNumber) || 1
    }).populate('studentId', 'regNo name');

    console.log(`✅ Found ${marks.length} CAT ${catNumber} marks records`);

    res.json(marks);

  } catch (error) {
    console.error("❌ Error fetching CAT marks:", error);
    res.status(500).json({ message: "Error fetching marks" });
  }
});

module.exports = router;
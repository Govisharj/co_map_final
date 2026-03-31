const express = require("express");
const router = express.Router();
const multer = require("multer");
const XLSX = require("xlsx");

const Student = require("../models/Student");
const Enrollment = require("../models/Enrollment");
const StaffSubject = require("../models/StaffSubject");
const { verifyToken } = require("../middleware/auth");

const upload = multer({ storage: multer.memoryStorage() });

router.post("/upload-students/:subjectId", verifyToken, upload.single("file"), async (req, res) => {
  try {
    const staffSubjectId = req.params.subjectId;

    console.log("\n" + "=".repeat(80));
    console.log("📤 STUDENT UPLOAD REQUEST - ENHANCED DEBUGGING");
    console.log("=".repeat(80));
    console.log(`🆔 StaffSubject ID from URL: ${staffSubjectId}`);
    console.log(`👤 User ID: ${req.user.id}`);
    console.log(`📧 User Email: ${req.user.email}`);
    console.log(`🔗 Full URL: ${req.originalUrl}`);
    console.log(`📋 Request params:`, req.params);
    console.log(`📄 File info: ${req.file ? `${req.file.originalname} (${req.file.size} bytes)` : 'No file'}`);

    // Verify the staff subject exists and belongs to the user
    const staffSubject = await StaffSubject.findById(staffSubjectId);
    if (!staffSubject) {
      console.log(`❌ StaffSubject not found with ID: ${staffSubjectId}`);
      return res.status(404).json({ message: "Staff subject not found" });
    }

    console.log(`✅ Found StaffSubject:`);
    console.log(`   - Subject Code: ${staffSubject.subjectCode}`);
    console.log(`   - Subject Name: ${staffSubject.subjectName}`);
    console.log(`   - Section: ${staffSubject.section}`);
    console.log(`   - Staff: ${staffSubject.staffName}`);
    console.log(`   - Current Student Count: ${staffSubject.studentCount || 0}`);
    
    // CRITICAL: Verify this is the correct subject the user intended to upload to
    console.log(`🚨 CRITICAL VERIFICATION:`);
    console.log(`   - User is uploading to: ${staffSubject.subjectCode} - ${staffSubject.subjectName} (Section ${staffSubject.section})`);
    console.log(`   - Staff: ${staffSubject.staffName} (${staffSubject.staffEmail})`);
    console.log(`   - Subject ID: ${staffSubjectId}`);
    
    // Check if this is the problematic DAV Section B
    if (staffSubject.subjectCode === "CS2401" && staffSubject.subjectName === "DAV" && staffSubject.section === "B") {
      console.log(`🚨 ALERT: This is DAV Section B - the subject with the duplication bug!`);
    }

    // Check if user has access (staff can only upload to their own subjects)
    if (req.user.role === "staff" && staffSubject.staffId.toString() !== req.user.id) {
      console.log(`❌ Access denied - Subject belongs to different staff`);
      return res.status(403).json({ message: "Access denied" });
    }

    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const workbook = XLSX.read(req.file.buffer);
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = XLSX.utils.sheet_to_json(sheet);

    console.log(`📊 Excel file contains ${data.length} rows`);
    console.log(`📋 Sample row:`, data[0]);
    console.log(`📋 Column headers:`, Object.keys(data[0] || {}));
    console.log(`📋 First 3 rows of raw data:`);
    data.slice(0, 3).forEach((row, index) => {
      console.log(`   Row ${index + 1}:`, row);
    });
    console.log(`📋 Last 3 rows of raw data:`);
    data.slice(-3).forEach((row, index) => {
      const actualIndex = data.length - 3 + index + 1;
      console.log(`   Row ${actualIndex}:`, row);
    });

    // Check existing enrollments BEFORE processing
    const existingEnrollments = await Enrollment.find({ subjectId: staffSubjectId })
      .populate("studentId");
    console.log(`🔍 BEFORE UPLOAD: ${existingEnrollments.length} existing enrollments`);
    if (existingEnrollments.length > 0) {
      console.log(`   First 3 existing students:`);
      existingEnrollments.slice(0, 3).forEach((enrollment, index) => {
        console.log(`     ${index + 1}. ${enrollment.studentId.regNo} - ${enrollment.studentId.name}`);
      });
    }

    let enrolled = 0;
    let skipped = 0;
    let errors = [];

    for (let i = 0; i < data.length; i++) {
      const row = data[i];
      
      // Handle MANY different column name variations for registration number
      const regNo = (
        row.regNo || 
        row.RegNo || 
        row.regno || 
        row.REGNO || 
        row['Register No'] ||
        row['RegisterNo'] ||
        row['register_no'] ||
        row['Register_No'] ||
        row['REGISTER_NO'] ||
        row['Registration No'] ||
        row['Registration Number'] ||
        row['Reg No'] ||
        row['Reg.No'] ||
        row['Student ID'] ||
        row['StudentID'] ||
        row['Roll No'] ||
        row['RollNo']
      )?.toString().trim().replace(/'/g, '');

      const name = (
        row.name || 
        row.Name || 
        row.NAME ||
        row['Student Name'] ||
        row['StudentName'] ||
        row['Full Name'] ||
        row['FullName']
      )?.toString().trim();

      console.log(`\n🔍 Processing row ${i + 1}:`);
      console.log(`   - RegNo: ${regNo}`);
      console.log(`   - Name: ${name}`);

      if (!regNo || !name) {
        console.log(`   ❌ Skipping - Missing regNo or name`);
        skipped++;
        continue;
      }

      // Find or create student
      let student = await Student.findOne({ regNo });
      console.log(`   - Student in DB: ${student ? 'EXISTS' : 'NEW'}`);

      if (!student) {
        student = await Student.create({
          regNo: regNo,
          name: name,
          department: row.department || row.Department || row.DEPARTMENT || staffSubject.department,
          regulation: row.regulation || row.Regulation || row.REGULATION || staffSubject.regulation,
          yearLevel: row.yearLevel || row.YearLevel || row['Year Level'] || row.year || staffSubject.yearLevel,
          email: row.email || row.Email || row.EMAIL,
          phone: row.phone || row.Phone || row.PHONE || row.mobile
        });
        console.log(`   ✅ Created new student: ${student._id}`);
      } else {
        console.log(`   ✅ Found existing student: ${student._id}`);
      }

      // CRITICAL: Check if already enrolled in THIS specific staff subject
      const existingEnrollment = await Enrollment.findOne({
        subjectId: staffSubjectId,
        studentId: student._id
      });

      console.log(`   - Existing enrollment in THIS subject: ${existingEnrollment ? 'YES' : 'NO'}`);
      
      if (existingEnrollment) {
        console.log(`   ❌ Already enrolled - Enrollment ID: ${existingEnrollment._id}`);
      }

      if (!existingEnrollment) {
        // CRITICAL: Before creating enrollment, double-check this student isn't from a different subject's upload
        const studentEnrollments = await Enrollment.find({ studentId: student._id })
          .populate("subjectId");
        
        console.log(`   - Student's current enrollments: ${studentEnrollments.length}`);
        studentEnrollments.forEach(enr => {
          const subj = enr.subjectId;
          if (subj) {
            console.log(`     • ${subj.subjectCode} - ${subj.subjectName} (Section ${subj.section}) - ${subj.staffName}`);
          } else {
            console.log('     • [Missing StaffSubject: possibly deleted]');
          }
        });
        
        // Check if this student is from the "problematic" list (first 7 from Database Section A)
        const problematicRegNos = [
          "3122235002054", "3122235002055", "3122235002056", "3122235002057",
          "3122235002058", "3122235002059", "3122235002060"
        ];
        
        if (problematicRegNos.includes(regNo)) {
          console.log(`🚨 WARNING: This is one of the problematic students (${regNo})`);
          console.log(`🚨 Current subject: ${staffSubject.subjectCode} - ${staffSubject.subjectName} (Section ${staffSubject.section})`);
          
          // If this is DAV Section B and we're trying to enroll a problematic student, 
          // this might be the bug in action!
          if (staffSubject.subjectCode === "CS2401" && staffSubject.subjectName === "DAV" && staffSubject.section === "B") {
            console.log(`🚨 CRITICAL: Attempting to enroll problematic student ${regNo} in DAV Section B!`);
            console.log(`🚨 This might be the bug! Check if this student should really be in the Excel file.`);
          }
        }
        
        const newEnrollment = await Enrollment.create({
          subjectId: staffSubjectId,
          studentId: student._id,
          enrolledBy: req.user.id
        });
        enrolled++;
        console.log(`   ✅ NEW ENROLLMENT CREATED: ${newEnrollment._id}`);
        console.log(`      - Student: ${regNo} (${name})`);
        console.log(`      - Subject: ${staffSubjectId}`);
        console.log(`      - Enrollment ID: ${newEnrollment._id}`);
      } else {
        skipped++;
        errors.push(`Already enrolled: ${regNo} - ${name}`);
        console.log(`   ⚠️  SKIPPED - Already enrolled`);
      }
    }

    // Update student count in StaffSubject
    const totalEnrolled = await Enrollment.countDocuments({ subjectId: staffSubjectId });
    await StaffSubject.findByIdAndUpdate(staffSubjectId, {
      studentCount: totalEnrolled,
      updatedAt: Date.now()
    });

    console.log("\n📈 UPLOAD SUMMARY:");
    console.log(`   ✅ Enrolled: ${enrolled}`);
    console.log(`   ⚠️  Skipped: ${skipped}`);
    console.log(`   📊 Total in file: ${data.length}`);
    console.log(`   👥 Total enrolled in this subject: ${totalEnrolled}`);
    
    // Verify final enrollments
    const finalEnrollments = await Enrollment.find({ subjectId: staffSubjectId })
      .populate("studentId")
      .sort({ "studentId.regNo": 1 });
    console.log(`🔍 AFTER UPLOAD: ${finalEnrollments.length} total enrollments`);
    if (finalEnrollments.length > 0) {
      console.log(`   First 5 students:`);
      finalEnrollments.slice(0, 5).forEach((enrollment, index) => {
        console.log(`     ${index + 1}. ${enrollment.studentId.regNo} - ${enrollment.studentId.name}`);
      });
      console.log(`   Last 5 students:`);
      finalEnrollments.slice(-5).forEach((enrollment, index) => {
        const actualIndex = finalEnrollments.length - 5 + index + 1;
        console.log(`     ${actualIndex}. ${enrollment.studentId.regNo} - ${enrollment.studentId.name}`);
      });
    }
    
    console.log("=".repeat(80) + "\n");

    res.json({
      message: "Students uploaded successfully",
      enrolled,
      skipped,
      total: data.length,
      details: errors.length > 0 ? errors.slice(0, 10) : undefined
    });

  } catch (error) {
    console.error("❌ Error uploading students:", error);
    res.status(500).json({ message: "Error uploading students", error: error.message });
  }
});

// Get enrolled students for a subject
router.get("/subjects/:subjectId/students", verifyToken, async (req, res) => {
  try {
    const staffSubjectId = req.params.subjectId;
    
    console.log(`\n📚 Fetching students for StaffSubject ID: ${staffSubjectId}`);
    
    const enrollments = await Enrollment.find({ subjectId: staffSubjectId })
      .populate("studentId")
      .sort({ "studentId.regNo": 1 });

    console.log(`👥 Found ${enrollments.length} enrollments for StaffSubject ${staffSubjectId}`);
    
    if (enrollments.length > 0) {
      console.log(`📋 Sample students:`, enrollments.slice(0, 3).map(e => ({
        regNo: e.studentId.regNo,
        name: e.studentId.name,
        enrollmentId: e._id
      })));
    }

    res.json(enrollments);
  } catch (error) {
    console.error("❌ Error fetching students:", error);
    res.status(500).json({ message: "Error fetching students" });
  }
});

module.exports = router;

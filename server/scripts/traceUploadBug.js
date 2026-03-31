const mongoose = require("mongoose");
const StaffSubject = require("../models/StaffSubject");
const Enrollment = require("../models/Enrollment");
const Student = require("../models/Student");
require("dotenv").config();

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping")
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.log("❌ MongoDB Error:", err));

async function traceUploadBug() {
  try {
    console.log("🔍 TRACING STUDENT UPLOAD BUG - DETAILED ANALYSIS");
    console.log("=".repeat(80));
    
    // Get all StaffSubjects
    const allStaffSubjects = await StaffSubject.find({}).sort({ createdAt: 1 });
    console.log(`📚 Total StaffSubjects: ${allStaffSubjects.length}`);
    
    console.log("\n📋 ALL STAFF SUBJECTS:");
    allStaffSubjects.forEach((subject, index) => {
      console.log(`   ${index + 1}. ${subject._id}`);
      console.log(`      - ${subject.subjectCode} - ${subject.subjectName} (Section ${subject.section})`);
      console.log(`      - Staff: ${subject.staffName}`);
      console.log(`      - Student Count: ${subject.studentCount || 0}`);
    });
    
    // Check the problematic students (first 7 from Database Section A)
    const problematicRegNos = [
      "3122235002054", "3122235002055", "3122235002056", "3122235002057",
      "3122235002058", "3122235002059", "3122235002060"
    ];
    
    console.log("\n🔍 ANALYZING PROBLEMATIC STUDENTS:");
    for (const regNo of problematicRegNos) {
      console.log(`\n👤 Student: ${regNo}`);
      
      const student = await Student.findOne({ regNo });
      if (!student) {
        console.log(`   ❌ Student not found in database`);
        continue;
      }
      
      console.log(`   ✅ Student ID: ${student._id}`);
      console.log(`   📝 Name: ${student.name}`);
      
      // Find all enrollments for this student
      const enrollments = await Enrollment.find({ studentId: student._id })
        .populate("subjectId");
      
      console.log(`   📊 Total Enrollments: ${enrollments.length}`);
      
      enrollments.forEach((enrollment, index) => {
        const subject = enrollment.subjectId;
        console.log(`     ${index + 1}. Subject: ${subject.subjectCode} - ${subject.subjectName} (Section ${subject.section})`);
        console.log(`        - StaffSubject ID: ${subject._id}`);
        console.log(`        - Enrollment ID: ${enrollment._id}`);
        console.log(`        - Staff: ${subject.staffName}`);
        console.log(`        - Enrolled By: ${enrollment.enrolledBy}`);
        console.log(`        - Created: ${enrollment.createdAt || 'Unknown'}`);
      });
    }
    
    // Check if there are any duplicate Student records
    console.log("\n🔍 CHECKING FOR DUPLICATE STUDENT RECORDS:");
    for (const regNo of problematicRegNos) {
      const duplicates = await Student.find({ regNo });
      if (duplicates.length > 1) {
        console.log(`❌ DUPLICATE STUDENT RECORDS for ${regNo}:`);
        duplicates.forEach((dup, index) => {
          console.log(`   ${index + 1}. ID: ${dup._id}, Name: ${dup.name}`);
        });
      } else {
        console.log(`✅ ${regNo}: Single record (${duplicates[0]?._id})`);
      }
    }
    
    // Check enrollment uniqueness constraint
    console.log("\n🔍 CHECKING ENROLLMENT UNIQUENESS:");
    const allEnrollments = await Enrollment.find({})
      .populate("subjectId")
      .populate("studentId");
    
    const enrollmentMap = new Map();
    let duplicateEnrollments = 0;
    
    allEnrollments.forEach(enrollment => {
      const key = `${enrollment.subjectId._id}-${enrollment.studentId._id}`;
      if (enrollmentMap.has(key)) {
        duplicateEnrollments++;
        console.log(`❌ DUPLICATE ENROLLMENT FOUND:`);
        console.log(`   Student: ${enrollment.studentId.regNo} - ${enrollment.studentId.name}`);
        console.log(`   Subject: ${enrollment.subjectId.subjectCode} - ${enrollment.subjectId.subjectName} (Section ${enrollment.subjectId.section})`);
        console.log(`   Enrollment IDs: ${enrollmentMap.get(key)} and ${enrollment._id}`);
      } else {
        enrollmentMap.set(key, enrollment._id);
      }
    });
    
    console.log(`\n📊 ENROLLMENT ANALYSIS:`);
    console.log(`   Total Enrollments: ${allEnrollments.length}`);
    console.log(`   Duplicate Enrollments: ${duplicateEnrollments}`);
    console.log(`   Unique Student-Subject Pairs: ${enrollmentMap.size}`);
    
    // Check the specific subjects mentioned in the bug report
    console.log("\n🔍 CHECKING SPECIFIC SUBJECTS FROM BUG REPORT:");
    
    // Database Section A (69afb451d6250f8c68fa3b00)
    const dbSectionA = await StaffSubject.findById("69afb451d6250f8c68fa3b00");
    if (dbSectionA) {
      console.log(`📚 Database Section A: ${dbSectionA.subjectCode} - ${dbSectionA.subjectName} (Section ${dbSectionA.section})`);
      console.log(`   Staff: ${dbSectionA.staffName}`);
      const dbEnrollments = await Enrollment.countDocuments({ subjectId: dbSectionA._id });
      console.log(`   Enrollments: ${dbEnrollments}`);
    }
    
    // DAV Section B (should be Seetha's subject)
    const davSectionB = await StaffSubject.findOne({
      subjectCode: "CS2401",
      subjectName: "DAV",
      section: "B",
      staffName: "Seetha"
    });
    
    if (davSectionB) {
      console.log(`📚 DAV Section B: ${davSectionB.subjectCode} - ${davSectionB.subjectName} (Section ${davSectionB.section})`);
      console.log(`   ID: ${davSectionB._id}`);
      console.log(`   Staff: ${davSectionB.staffName}`);
      const davEnrollments = await Enrollment.countDocuments({ subjectId: davSectionB._id });
      console.log(`   Enrollments: ${davEnrollments}`);
    }
    
  } catch (error) {
    console.error("❌ Error tracing bug:", error);
  } finally {
    mongoose.connection.close();
  }
}

traceUploadBug();
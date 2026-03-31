const mongoose = require("mongoose");
const StaffSubject = require("../models/StaffSubject");
const Enrollment = require("../models/Enrollment");
const Student = require("../models/Student");
require("dotenv").config();

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping")
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.log("❌ MongoDB Error:", err));

async function debugStudentUploadBug() {
  try {
    console.log("🔍 DEBUGGING STUDENT UPLOAD BUG");
    console.log("=".repeat(80));
    
    // Find DAV Section B (the one with duplicates)
    const davSectionB = await StaffSubject.findOne({
      subjectCode: "CS2401",
      subjectName: "DAV",
      section: "B",
      staffName: "Seetha"
    });
    
    if (!davSectionB) {
      console.log("❌ DAV Section B not found");
      return;
    }
    
    console.log(`📚 DAV Section B: ${davSectionB._id}`);
    console.log(`   - Subject: ${davSectionB.subjectCode} - ${davSectionB.subjectName} (Section ${davSectionB.section})`);
    console.log(`   - Student Count: ${davSectionB.studentCount || 0}`);
    
    // Get all enrollments for DAV Section B
    const davEnrollments = await Enrollment.find({ subjectId: davSectionB._id })
      .populate("studentId")
      .sort({ createdAt: 1 }); // Sort by creation time
    
    console.log(`\n📋 DAV Section B has ${davEnrollments.length} enrollments:`);
    
    // Show all enrollments with creation timestamps
    davEnrollments.forEach((enrollment, index) => {
      console.log(`   ${index + 1}. ${enrollment.studentId.regNo} - ${enrollment.studentId.name}`);
      console.log(`      - Enrollment ID: ${enrollment._id}`);
      console.log(`      - Created: ${enrollment.createdAt || 'Unknown'}`);
      console.log(`      - Enrolled By: ${enrollment.enrolledBy || 'Unknown'}`);
    });
    
    // Check if these students exist in other subjects
    console.log(`\n🔍 CHECKING IF THESE STUDENTS EXIST IN OTHER SUBJECTS:`);
    
    for (let i = 0; i < Math.min(7, davEnrollments.length); i++) {
      const enrollment = davEnrollments[i];
      const student = enrollment.studentId;
      
      console.log(`\n👤 Student ${i + 1}: ${student.regNo} - ${student.name}`);
      
      // Find all enrollments for this student
      const allEnrollments = await Enrollment.find({ studentId: student._id })
        .populate("subjectId");
      
      console.log(`   - Total enrollments: ${allEnrollments.length}`);
      allEnrollments.forEach(enr => {
        if (enr.subjectId) {
          console.log(`     • ${enr.subjectId.subjectCode} - ${enr.subjectId.subjectName} (Section ${enr.subjectId.section})`);
          console.log(`       Enrollment ID: ${enr._id}, Created: ${enr.createdAt || 'Unknown'}`);
        }
      });
    }
    
    // Check the Database Section A to see if it's the source
    console.log(`\n🔍 CHECKING DATABASE SECTION A (SUSPECTED SOURCE):`);
    const dbSectionA = await StaffSubject.findById("69afb451d6250f8c68fa3b00");
    const dbEnrollments = await Enrollment.find({ subjectId: dbSectionA._id })
      .populate("studentId")
      .sort({ "studentId.regNo": 1 });
    
    console.log(`📚 Database Section A has ${dbEnrollments.length} students`);
    console.log(`First 7 students:`);
    dbEnrollments.slice(0, 7).forEach((enrollment, index) => {
      console.log(`   ${index + 1}. ${enrollment.studentId.regNo} - ${enrollment.studentId.name}`);
    });
    
    // Compare the first 7 students
    console.log(`\n🔍 COMPARING FIRST 7 STUDENTS:`);
    const davFirst7 = davEnrollments.slice(0, 7);
    const dbFirst7 = dbEnrollments.slice(0, 7);
    
    let matchCount = 0;
    for (let i = 0; i < Math.min(davFirst7.length, dbFirst7.length); i++) {
      const davStudent = davFirst7[i].studentId;
      const dbStudent = dbFirst7[i].studentId;
      const isMatch = davStudent.regNo === dbStudent.regNo;
      
      if (isMatch) matchCount++;
      
      console.log(`   ${i + 1}. DAV: ${davStudent.regNo} | DB: ${dbStudent.regNo} ${isMatch ? '❌ MATCH' : '✅ DIFFERENT'}`);
    }
    
    console.log(`\n📊 MATCH SUMMARY: ${matchCount}/${Math.min(davFirst7.length, dbFirst7.length)} students match`);
    
    if (matchCount > 0) {
      console.log(`❌ CONFIRMED: First ${matchCount} students in DAV Section B are duplicates from Database Section A`);
    } else {
      console.log(`✅ No duplicates found`);
    }
    
  } catch (error) {
    console.error("❌ Error debugging:", error);
  } finally {
    mongoose.connection.close();
  }
}

debugStudentUploadBug();
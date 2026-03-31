const mongoose = require("mongoose");
const StaffSubject = require("../models/StaffSubject");
const Enrollment = require("../models/Enrollment");
const Student = require("../models/Student");
require("dotenv").config();

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping")
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.log("❌ MongoDB Error:", err));

async function diagnoseStudentMixing() {
  try {
    console.log("🔍 DIAGNOSING STUDENT MIXING ISSUE");
    console.log("=".repeat(80));
    
    // Find all DAV subjects (different sections)
    const davSubjects = await StaffSubject.find({ 
      subjectCode: "CS2401",
      subjectName: "DAV" 
    });
    
    console.log(`📚 Found ${davSubjects.length} DAV subjects:`);
    
    for (const subject of davSubjects) {
      console.log(`\n🔍 StaffSubject: ${subject._id}`);
      console.log(`   - Subject: ${subject.subjectCode} - ${subject.subjectName}`);
      console.log(`   - Section: ${subject.section}`);
      console.log(`   - Staff: ${subject.staffName}`);
      console.log(`   - Student Count: ${subject.studentCount || 0}`);
      
      // Get enrollments for this specific staff subject
      const enrollments = await Enrollment.find({ subjectId: subject._id })
        .populate("studentId")
        .sort({ "studentId.regNo": 1 });
      
      console.log(`   - Actual Enrollments: ${enrollments.length}`);
      
      if (enrollments.length > 0) {
        console.log(`   - First 5 students:`);
        enrollments.slice(0, 5).forEach((enrollment, index) => {
          console.log(`     ${index + 1}. ${enrollment.studentId.regNo} - ${enrollment.studentId.name}`);
        });
        
        console.log(`   - Last 5 students:`);
        enrollments.slice(-5).forEach((enrollment, index) => {
          console.log(`     ${enrollments.length - 4 + index}. ${enrollment.studentId.regNo} - ${enrollment.studentId.name}`);
        });
      }
    }
    
    // Check for duplicate enrollments (same student in multiple sections)
    console.log("\n🔍 CHECKING FOR DUPLICATE ENROLLMENTS:");
    const allEnrollments = await Enrollment.find({})
      .populate("studentId")
      .populate("subjectId");
    
    const studentSubjectMap = {};
    
    for (const enrollment of allEnrollments) {
      if (enrollment.subjectId && enrollment.subjectId.subjectCode === "CS2401") {
        const studentId = enrollment.studentId._id.toString();
        const subjectCode = enrollment.subjectId.subjectCode;
        const section = enrollment.subjectId.section;
        
        const key = `${studentId}-${subjectCode}`;
        
        if (!studentSubjectMap[key]) {
          studentSubjectMap[key] = [];
        }
        
        studentSubjectMap[key].push({
          section: section,
          staffSubjectId: enrollment.subjectId._id,
          regNo: enrollment.studentId.regNo,
          name: enrollment.studentId.name
        });
      }
    }
    
    // Find students enrolled in multiple sections of the same subject
    const duplicates = Object.entries(studentSubjectMap).filter(([key, enrollments]) => enrollments.length > 1);
    
    if (duplicates.length > 0) {
      console.log(`❌ Found ${duplicates.length} students enrolled in multiple sections:`);
      duplicates.slice(0, 10).forEach(([key, enrollments]) => {
        const student = enrollments[0];
        console.log(`   - ${student.regNo} (${student.name}) enrolled in sections: ${enrollments.map(e => e.section).join(', ')}`);
      });
    } else {
      console.log("✅ No duplicate enrollments found");
    }
    
  } catch (error) {
    console.error("❌ Error diagnosing:", error);
  } finally {
    mongoose.connection.close();
  }
}

diagnoseStudentMixing();
const mongoose = require("mongoose");
const StaffSubject = require("../models/StaffSubject");
const Enrollment = require("../models/Enrollment");
const Student = require("../models/Student");
require("dotenv").config();

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping")
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.log("❌ MongoDB Error:", err));

async function monitorUploadProcess() {
  try {
    console.log("📊 MONITORING UPLOAD PROCESS - BEFORE STATE");
    console.log("=".repeat(80));
    
    // Get current state of all subjects
    const allStaffSubjects = await StaffSubject.find({}).sort({ subjectCode: 1, section: 1 });
    
    console.log("📚 CURRENT SUBJECT ENROLLMENT COUNTS:");
    for (const subject of allStaffSubjects) {
      const enrollmentCount = await Enrollment.countDocuments({ subjectId: subject._id });
      console.log(`   ${subject.subjectCode} - ${subject.subjectName} (Section ${subject.section}) - ${subject.staffName}: ${enrollmentCount} students`);
      
      if (enrollmentCount > 0) {
        // Show first 3 students
        const enrollments = await Enrollment.find({ subjectId: subject._id })
          .populate("studentId")
          .limit(3)
          .sort({ "studentId.regNo": 1 });
        
        console.log(`     First 3 students:`);
        enrollments.forEach((enrollment, index) => {
          console.log(`       ${index + 1}. ${enrollment.studentId.regNo} - ${enrollment.studentId.name}`);
        });
      }
    }
    
    // Check the specific problematic students
    const problematicRegNos = [
      "3122235002054", "3122235002055", "3122235002056", "3122235002057"
    ];
    
    console.log("\n🔍 CURRENT STATE OF PROBLEMATIC STUDENTS:");
    for (const regNo of problematicRegNos) {
      const student = await Student.findOne({ regNo });
      if (student) {
        const enrollments = await Enrollment.find({ studentId: student._id })
          .populate("subjectId");
        
        console.log(`👤 ${regNo} - ${student.name}: ${enrollments.length} enrollments`);
        enrollments.forEach(enrollment => {
          const subject = enrollment.subjectId;
          console.log(`     • ${subject.subjectCode} - ${subject.subjectName} (Section ${subject.section}) - ${subject.staffName}`);
        });
      }
    }
    
    console.log("\n⏰ MONITORING COMPLETE - Ready for upload test");
    console.log("📝 Instructions:");
    console.log("   1. Now upload students to DAV Section B");
    console.log("   2. After upload, run this script again to see changes");
    console.log("   3. Compare before/after states to identify the issue");
    
  } catch (error) {
    console.error("❌ Error monitoring:", error);
  } finally {
    mongoose.connection.close();
  }
}

monitorUploadProcess();
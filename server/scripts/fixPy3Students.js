const mongoose = require("mongoose");
require("dotenv").config();

const Enrollment = require("../models/Enrollment");
const StaffSubject = require("../models/StaffSubject");
const Student = require("../models/Student");

async function fix() {
  try {
    await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping");
    
    const py3 = await StaffSubject.findOne({ subjectCode: "CS7011" });
    
    console.log("\n🔧 Fixing py3 student list...\n");
    
    // Get all enrollments for py3
    const enrollments = await Enrollment.find({ subjectId: py3._id })
      .populate('studentId');
    
    console.log(`Total enrollments: ${enrollments.length}`);
    
    // Students that should NOT be in py3 (they belong to SQL)
    const sqlStudentRegNos = [
      "3122235002054", // Jeya Sangavi
      "3122235002055", // Kamalesh S
      "3122235002056", // Kamalika M
      "3122235002057", // Karim Mydeen N
      "3122235002058", // Karuppasamy S
      "3122235002059", // Kathir S
      "3122235002060"  // Kathirvelan J
    ];
    
    let deleted = 0;
    
    for (const enrollment of enrollments) {
      if (sqlStudentRegNos.includes(enrollment.studentId.regNo)) {
        console.log(`❌ Removing: ${enrollment.studentId.regNo} - ${enrollment.studentId.name}`);
        await Enrollment.findByIdAndDelete(enrollment._id);
        deleted++;
      }
    }
    
    console.log(`\n✅ Removed ${deleted} wrong students from py3`);
    
    // Update student count
    const remaining = await Enrollment.countDocuments({ subjectId: py3._id });
    await StaffSubject.findByIdAndUpdate(py3._id, { studentCount: remaining });
    
    console.log(`✅ py3 now has ${remaining} students`);
    
    // Show first 10 students
    const correct = await Enrollment.find({ subjectId: py3._id })
      .populate('studentId')
      .limit(10);
    
    console.log(`\n📋 First 10 students in py3 now:`);
    correct.forEach((e, i) => {
      console.log(`   ${i+1}. ${e.studentId.regNo} - ${e.studentId.name}`);
    });
    
    await mongoose.connection.close();
  } catch (error) {
    console.error("Error:", error);
  }
}

fix();

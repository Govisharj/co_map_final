const mongoose = require("mongoose");
require("dotenv").config();

const Enrollment = require("../models/Enrollment");
const StaffSubject = require("../models/StaffSubject");

async function showDetails() {
  try {
    await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping");
    
    const staffSubjects = await StaffSubject.find();
    
    console.log("\n📊 ENROLLMENT ANALYSIS\n");
    console.log("=".repeat(80));
    
    for (const ss of staffSubjects) {
      console.log(`\n📚 Subject: ${ss.subjectCode} - ${ss.subjectName} (Section ${ss.section})`);
      console.log(`   StaffSubject ID: ${ss._id}`);
      
      const enrollments = await Enrollment.find({ subjectId: ss._id })
        .populate('studentId')
        .limit(10);
      
      console.log(`   Total Students: ${await Enrollment.countDocuments({ subjectId: ss._id })}`);
      console.log(`   First 10 students:`);
      
      enrollments.forEach((e, i) => {
        console.log(`   ${i+1}. ${e.studentId.regNo} - ${e.studentId.name}`);
        console.log(`      Enrollment ID: ${e._id}`);
        console.log(`      Points to StaffSubject: ${e.subjectId}`);
      });
    }
    
    console.log("\n" + "=".repeat(80));
    console.log("\n❓ QUESTION: Did you upload DIFFERENT student lists for each subject?");
    console.log("   Or did you upload the SAME Excel file to all three subjects?");
    console.log("\n💡 Each subject should have its own student list!");
    console.log("   - CS1101 should have students enrolled in CS1101");
    console.log("   - CS201 should have students enrolled in CS201");
    console.log("   - CS6011 should have students enrolled in CS6011\n");
    
    await mongoose.connection.close();
  } catch (error) {
    console.error("Error:", error);
  }
}

showDetails();

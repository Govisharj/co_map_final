const mongoose = require("mongoose");
require("dotenv").config();

const StaffSubject = require("../models/StaffSubject");
const Enrollment = require("../models/Enrollment");

async function checkAll() {
  try {
    await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping");
    
    // Find ALL subjects with py3 or CS7011
    const allPy3 = await StaffSubject.find({
      $or: [
        { subjectCode: "CS7011" },
        { subjectName: /py3/i }
      ]
    });
    
    console.log(`\n📚 Found ${allPy3.length} py3 subject(s):\n`);
    
    for (const subject of allPy3) {
      console.log(`Subject ID: ${subject._id}`);
      console.log(`Code: ${subject.subjectCode}`);
      console.log(`Name: ${subject.subjectName}`);
      console.log(`Section: ${subject.section}`);
      console.log(`Staff: ${subject.staffName}`);
      
      const count = await Enrollment.countDocuments({ subjectId: subject._id });
      console.log(`Students enrolled: ${count}`);
      
      const enrollments = await Enrollment.find({ subjectId: subject._id })
        .populate('studentId')
        .limit(5);
      
      console.log(`First 5 students:`);
      enrollments.forEach((e, i) => {
        console.log(`  ${i+1}. ${e.studentId.regNo} - ${e.studentId.name}`);
      });
      console.log('');
    }
    
    await mongoose.connection.close();
  } catch (error) {
    console.error("Error:", error);
  }
}

checkAll();

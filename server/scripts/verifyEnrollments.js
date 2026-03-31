const mongoose = require("mongoose");
require("dotenv").config();

const Enrollment = require("../models/Enrollment");
const StaffSubject = require("../models/StaffSubject");
const Student = require("../models/Student");

async function verify() {
  try {
    await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping");
    
    // Find py3 subject
    const py3 = await StaffSubject.findOne({ subjectCode: "CS7011" });
    console.log("\n📚 CS7011 - py3");
    console.log(`   ID: ${py3._id}`);
    
    const py3Enrollments = await Enrollment.find({ subjectId: py3._id })
      .populate('studentId')
      .limit(10);
    
    console.log(`   Students (first 10):`);
    py3Enrollments.forEach((e, i) => {
      console.log(`   ${i+1}. ${e.studentId.regNo} - ${e.studentId.name}`);
    });
    
    // Find SQL subject
    const sql = await StaffSubject.findOne({ subjectCode: "CS101" });
    console.log("\n📚 CS101 - SQL");
    console.log(`   ID: ${sql._id}`);
    
    const sqlEnrollments = await Enrollment.find({ subjectId: sql._id })
      .populate('studentId')
      .limit(10);
    
    console.log(`   Students (first 10):`);
    sqlEnrollments.forEach((e, i) => {
      console.log(`   ${i+1}. ${e.studentId.regNo} - ${e.studentId.name}`);
    });
    
    await mongoose.connection.close();
  } catch (error) {
    console.error("Error:", error);
  }
}

verify();

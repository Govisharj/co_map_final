const mongoose = require("mongoose");
const StaffSubject = require("../models/StaffSubject");
const Enrollment = require("../models/Enrollment");
const Student = require("../models/Student");
require("dotenv").config();

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping")
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.log("❌ MongoDB Error:", err));

async function simulateUploadBug() {
  try {
    console.log("🧪 SIMULATING UPLOAD BUG - MANUAL ENROLLMENT TEST");
    console.log("=".repeat(80));
    
    // Find DAV Section B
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
    
    console.log(`📚 DAV Section B ID: ${davSectionB._id}`);
    
    // Simulate the exact data that should be uploaded to DAV Section B
    const testStudents = [
      { regNo: "3122235002001", name: "Aashish B" },
      { regNo: "3122235002002", name: "Abhishek K" },
      { regNo: "3122235002003", name: "Aditya S" },
      { regNo: "3122235002004", name: "Ajith M" },
      { regNo: "3122235002005", name: "Akash S" }
    ];
    
    console.log(`\n🧪 SIMULATING UPLOAD OF ${testStudents.length} STUDENTS TO DAV SECTION B:`);
    
    let enrolled = 0;
    let skipped = 0;
    
    for (const studentData of testStudents) {
      console.log(`\n🔍 Processing: ${studentData.regNo} - ${studentData.name}`);
      
      // Find or create student (same logic as upload route)
      let student = await Student.findOne({ regNo: studentData.regNo });
      console.log(`   - Student in DB: ${student ? 'EXISTS' : 'NEW'}`);
      
      if (!student) {
        student = await Student.create({
          regNo: studentData.regNo,
          name: studentData.name,
          department: davSectionB.department,
          regulation: davSectionB.regulation,
          yearLevel: davSectionB.yearLevel
        });
        console.log(`   ✅ Created new student: ${student._id}`);
      } else {
        console.log(`   ✅ Found existing student: ${student._id}`);
      }
      
      // Check if already enrolled in DAV Section B
      const existingEnrollment = await Enrollment.findOne({
        subjectId: davSectionB._id,
        studentId: student._id
      });
      
      console.log(`   - Existing enrollment in DAV Section B: ${existingEnrollment ? 'YES' : 'NO'}`);
      
      if (!existingEnrollment) {
        const newEnrollment = await Enrollment.create({
          subjectId: davSectionB._id,
          studentId: student._id,
          enrolledBy: davSectionB.staffId
        });
        enrolled++;
        console.log(`   ✅ NEW ENROLLMENT CREATED: ${newEnrollment._id}`);
      } else {
        skipped++;
        console.log(`   ⚠️  SKIPPED - Already enrolled`);
      }
    }
    
    console.log(`\n📊 SIMULATION RESULTS:`);
    console.log(`   ✅ Enrolled: ${enrolled}`);
    console.log(`   ⚠️  Skipped: ${skipped}`);
    
    // Check final state
    const finalEnrollments = await Enrollment.find({ subjectId: davSectionB._id })
      .populate("studentId")
      .sort({ "studentId.regNo": 1 });
    
    console.log(`\n🔍 FINAL STATE - DAV Section B has ${finalEnrollments.length} enrollments:`);
    finalEnrollments.forEach((enrollment, index) => {
      console.log(`   ${index + 1}. ${enrollment.studentId.regNo} - ${enrollment.studentId.name}`);
    });
    
    // Check if the problematic students got enrolled somehow
    const problematicRegNos = ["3122235002054", "3122235002055", "3122235002056"];
    let problematicFound = 0;
    
    for (const regNo of problematicRegNos) {
      const found = finalEnrollments.find(e => e.studentId.regNo === regNo);
      if (found) {
        problematicFound++;
        console.log(`❌ PROBLEMATIC STUDENT FOUND: ${regNo} - ${found.studentId.name}`);
      }
    }
    
    if (problematicFound > 0) {
      console.log(`\n❌ BUG REPRODUCED: ${problematicFound} problematic students found in DAV Section B`);
    } else {
      console.log(`\n✅ NO BUG: No problematic students found in DAV Section B`);
    }
    
  } catch (error) {
    console.error("❌ Error simulating upload:", error);
  } finally {
    mongoose.connection.close();
  }
}

simulateUploadBug();
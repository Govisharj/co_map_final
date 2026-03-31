const mongoose = require("mongoose");
const StaffSubject = require("../models/StaffSubject");
const Enrollment = require("../models/Enrollment");
const Student = require("../models/Student");
require("dotenv").config();

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping")
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.log("❌ MongoDB Error:", err));

async function fixDAVSectionB() {
  try {
    console.log("🔧 FIXING DAV SECTION B - REMOVING WRONG STUDENTS");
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
    
    // The problematic students (first 7 from Database Section A)
    const problematicRegNos = [
      "3122235002054", "3122235002055", "3122235002056", "3122235002057",
      "3122235002058", "3122235002059", "3122235002060"
    ];
    
    console.log("\n🗑️  REMOVING PROBLEMATIC STUDENTS FROM DAV SECTION B:");
    
    let removedCount = 0;
    for (const regNo of problematicRegNos) {
      const student = await Student.findOne({ regNo });
      if (student) {
        const enrollment = await Enrollment.findOneAndDelete({
          subjectId: davSectionB._id,
          studentId: student._id
        });
        
        if (enrollment) {
          removedCount++;
          console.log(`   ✅ Removed: ${regNo} - ${student.name} (Enrollment: ${enrollment._id})`);
        } else {
          console.log(`   ⚠️  Not found: ${regNo} - ${student.name}`);
        }
      }
    }
    
    console.log(`\n📊 Removed ${removedCount} problematic students`);
    
    // Now add the missing students from the Excel file
    const missingStudents = [
      { regNo: "3122235002085", name: "Tejas R" },
      { regNo: "3122235002087", name: "Varun K" },
      { regNo: "3122235002047", name: "Vignesh S" },
      { regNo: "3122235002059", name: "Vijay S" },
      { regNo: "3122235002066", name: "Vimal S" },
      { regNo: "3122235002076", name: "Vinoth M" },
      { regNo: "3122235002074", name: "Yogesh S" }
    ];
    
    console.log("\n➕ ADDING MISSING STUDENTS:");
    
    let addedCount = 0;
    for (const studentData of missingStudents) {
      // Find or create student
      let student = await Student.findOne({ regNo: studentData.regNo });
      
      if (!student) {
        student = await Student.create({
          regNo: studentData.regNo,
          name: studentData.name,
          department: davSectionB.department,
          regulation: davSectionB.regulation,
          yearLevel: davSectionB.yearLevel
        });
        console.log(`   ✅ Created student: ${studentData.regNo} - ${studentData.name}`);
      }
      
      // Check if already enrolled
      const existingEnrollment = await Enrollment.findOne({
        subjectId: davSectionB._id,
        studentId: student._id
      });
      
      if (!existingEnrollment) {
        const newEnrollment = await Enrollment.create({
          subjectId: davSectionB._id,
          studentId: student._id,
          enrolledBy: davSectionB.staffId
        });
        addedCount++;
        console.log(`   ✅ Enrolled: ${studentData.regNo} - ${studentData.name} (Enrollment: ${newEnrollment._id})`);
      } else {
        console.log(`   ⚠️  Already enrolled: ${studentData.regNo} - ${studentData.name}`);
      }
    }
    
    console.log(`\n📊 Added ${addedCount} missing students`);
    
    // Update student count
    const totalEnrolled = await Enrollment.countDocuments({ subjectId: davSectionB._id });
    await StaffSubject.findByIdAndUpdate(davSectionB._id, {
      studentCount: totalEnrolled,
      updatedAt: Date.now()
    });
    
    console.log(`\n📈 FINAL RESULT:`);
    console.log(`   - Removed: ${removedCount} problematic students`);
    console.log(`   - Added: ${addedCount} missing students`);
    console.log(`   - Total enrolled: ${totalEnrolled}`);
    
    // Verify the fix
    const finalEnrollments = await Enrollment.find({ subjectId: davSectionB._id })
      .populate("studentId")
      .sort({ "studentId.regNo": 1 });
    
    console.log(`\n🔍 VERIFICATION - First 5 students:`);
    finalEnrollments.slice(0, 5).forEach((enrollment, index) => {
      console.log(`   ${index + 1}. ${enrollment.studentId.regNo} - ${enrollment.studentId.name}`);
    });
    
    console.log(`\n🔍 VERIFICATION - Last 5 students:`);
    finalEnrollments.slice(-5).forEach((enrollment, index) => {
      const actualIndex = finalEnrollments.length - 5 + index + 1;
      console.log(`   ${actualIndex}. ${enrollment.studentId.regNo} - ${enrollment.studentId.name}`);
    });
    
    // Check if any problematic students remain
    let problematicRemaining = 0;
    for (const regNo of problematicRegNos) {
      const found = finalEnrollments.find(e => e.studentId.regNo === regNo);
      if (found) {
        problematicRemaining++;
        console.log(`❌ PROBLEMATIC STUDENT STILL FOUND: ${regNo} - ${found.studentId.name}`);
      }
    }
    
    if (problematicRemaining === 0) {
      console.log(`\n✅ SUCCESS: No problematic students found in DAV Section B`);
    } else {
      console.log(`\n❌ ISSUE: ${problematicRemaining} problematic students still found`);
    }
    
  } catch (error) {
    console.error("❌ Error fixing DAV Section B:", error);
  } finally {
    mongoose.connection.close();
  }
}

fixDAVSectionB();
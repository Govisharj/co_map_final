const mongoose = require("mongoose");
const StaffSubject = require("../models/StaffSubject");
const Student = require("../models/Student");
const CATMarks = require("../models/CATMarks");
require("dotenv").config();

async function testCATMarks() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB");

    // Find a staff subject to test with
    const staffSubject = await StaffSubject.findOne();
    if (!staffSubject) {
      console.log("❌ No staff subjects found");
      return;
    }

    // Find a student to test with
    const student = await Student.findOne();
    if (!student) {
      console.log("❌ No students found");
      return;
    }

    console.log(`📚 Testing CAT marks for:`);
    console.log(`   Subject: ${staffSubject.subjectCode} - ${staffSubject.subjectName}`);
    console.log(`   Student: ${student.regNo} - ${student.name}`);

    // Test creating CAT 1 marks
    const catMarks1 = new CATMarks({
      studentId: student._id,
      subjectId: staffSubject._id,
      catNumber: 1,
      regulation: staffSubject.regulation,
      department: staffSubject.department,
      academicYear: staffSubject.academicYear,
      yearLevel: staffSubject.yearLevel,
      section: staffSubject.section,
      q1: 2, q2: 2, q3: 1, q4: 2,        // Part A: 7/8
      q5: 6, q6: 5, q7: 6,               // Part B: 17/18
      q8: 12, q9: 10, q10: 12, q11: 11,  // Part C: 45/48
      total: 69,                         // Total: 69/74
      teacherName: "Test Teacher"
    });

    await catMarks1.save();
    console.log("✅ CAT 1 marks created successfully");

    // Test creating CAT 2 marks
    const catMarks2 = new CATMarks({
      studentId: student._id,
      subjectId: staffSubject._id,
      catNumber: 2,
      regulation: staffSubject.regulation,
      department: staffSubject.department,
      academicYear: staffSubject.academicYear,
      yearLevel: staffSubject.yearLevel,
      section: staffSubject.section,
      q1: 2, q2: 1, q3: 2, q4: 2,        // Part A: 7/8
      q5: 5, q6: 6, q7: 5,               // Part B: 16/18
      q8: 11, q9: 12, q10: 10, q11: 12,  // Part C: 45/48
      total: 68,                         // Total: 68/74
      teacherName: "Test Teacher"
    });

    await catMarks2.save();
    console.log("✅ CAT 2 marks created successfully");

    // Test fetching CAT 1 marks
    const fetchedCAT1 = await CATMarks.find({
      subjectId: staffSubject._id,
      catNumber: 1
    }).populate('studentId', 'regNo name');

    console.log(`✅ Fetched ${fetchedCAT1.length} CAT 1 marks records`);

    // Test fetching CAT 2 marks
    const fetchedCAT2 = await CATMarks.find({
      subjectId: staffSubject._id,
      catNumber: 2
    }).populate('studentId', 'regNo name');

    console.log(`✅ Fetched ${fetchedCAT2.length} CAT 2 marks records`);

    console.log("\n🎯 CAT Marks system is working correctly!");

  } catch (error) {
    console.error("❌ Error:", error.message);
  } finally {
    await mongoose.disconnect();
    console.log("🔌 Disconnected from MongoDB");
  }
}

testCATMarks();
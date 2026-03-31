const mongoose = require("mongoose");
require("dotenv").config({ path: "../.env" });

const StaffSubject = require("../models/StaffSubject");

async function testFetch() {
  try {
    console.log("🔄 Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping");
    console.log("✅ Connected to MongoDB\n");

    // Get all staff subjects
    const staffSubjects = await StaffSubject.find({});
    console.log(`📊 Found ${staffSubjects.length} staff subjects:\n`);

    staffSubjects.forEach((subject, index) => {
      console.log(`${index + 1}. ID: ${subject._id}`);
      console.log(`   Subject: ${subject.subjectCode} - ${subject.subjectName}`);
      console.log(`   Section: ${subject.section}`);
      console.log(`   Staff: ${subject.staffName}`);
      console.log(`   Regulation: ${subject.regulation}`);
      console.log(`   Academic Year: ${subject.academicYear}`);
      console.log("");
    });

    // Test fetching a specific one
    if (staffSubjects.length > 0) {
      const testId = staffSubjects[0]._id;
      console.log(`🔍 Testing fetch of specific StaffSubject: ${testId}`);
      
      const specificSubject = await StaffSubject.findById(testId);
      if (specificSubject) {
        console.log("✅ Successfully fetched specific StaffSubject:");
        console.log(`   ${specificSubject.subjectCode} - ${specificSubject.subjectName} (Section ${specificSubject.section})`);
      } else {
        console.log("❌ Failed to fetch specific StaffSubject");
      }
    }

    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
}

testFetch();
const mongoose = require("mongoose");
const StaffSubject = require("../models/StaffSubject");
require("dotenv").config();

async function checkSubjectIds() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB");

    const subjects = await StaffSubject.find({});
    console.log(`📚 Found ${subjects.length} staff subjects:`);
    
    subjects.forEach(subject => {
      console.log(`   ID: ${subject._id}`);
      console.log(`   Subject: ${subject.subjectCode} - ${subject.subjectName} (Section ${subject.section})`);
      console.log(`   Staff: ${subject.staffId}`);
      console.log("   ---");
    });

  } catch (error) {
    console.error("❌ Error:", error.message);
  } finally {
    await mongoose.disconnect();
    console.log("🔌 Disconnected from MongoDB");
  }
}

checkSubjectIds();
const mongoose = require("mongoose");
require("dotenv").config({ path: "../.env" });

const StaffSubject = require("../models/StaffSubject");
const BaseSubject = require("../models/BaseSubject");

async function deleteEnrollment() {
  try {
    console.log("🔄 Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping");
    console.log("✅ Connected to MongoDB\n");

    // Get command line arguments
    const args = process.argv.slice(2);
    
    if (args.length === 0) {
      console.log("Usage: node deleteSpecificEnrollment.js <staffSubjectId>");
      console.log("\nTo find IDs, run: node checkCurrentEnrollments.js");
      process.exit(0);
    }

    const staffSubjectId = args[0];

    // Find the staff subject
    const staffSubject = await StaffSubject.findById(staffSubjectId);

    if (!staffSubject) {
      console.log(`❌ StaffSubject with ID ${staffSubjectId} not found.`);
      process.exit(1);
    }

    console.log("📋 Found StaffSubject:");
    console.log(`   Subject: ${staffSubject.subjectCode} - ${staffSubject.subjectName}`);
    console.log(`   Section: ${staffSubject.section}`);
    console.log(`   Staff: ${staffSubject.staffName} (${staffSubject.staffEmail})`);
    console.log(`   Students: ${staffSubject.studentCount || 0}`);
    console.log(`   Active: ${staffSubject.isActive}`);

    console.log("\n⚠️  Deleting this enrollment...");
    await StaffSubject.findByIdAndDelete(staffSubjectId);

    console.log("✅ Enrollment deleted successfully!");
    console.log("\nYou can now enroll this subject again with any section.");

    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
}

deleteEnrollment();

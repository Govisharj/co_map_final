const mongoose = require("mongoose");
require("dotenv").config({ path: "../.env" });

const StaffSubject = require("../models/StaffSubject");
const Teacher = require("../models/teacher");

async function updateStaffNames() {
  try {
    console.log("🔄 Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping");
    console.log("✅ Connected to MongoDB\n");

    // Get all staff subjects
    const staffSubjects = await StaffSubject.find({});
    console.log(`📊 Found ${staffSubjects.length} staff subject enrollments\n`);

    if (staffSubjects.length === 0) {
      console.log("No staff subjects to update.");
      process.exit(0);
    }

    let updatedCount = 0;
    let skippedCount = 0;

    for (const staffSubject of staffSubjects) {
      // Find the teacher by staffId
      const teacher = await Teacher.findById(staffSubject.staffId);

      if (!teacher) {
        console.log(`⚠️  Staff not found for ID: ${staffSubject.staffId}`);
        skippedCount++;
        continue;
      }

      // Check if staffName needs updating
      if (staffSubject.staffName === "Staff" || !staffSubject.staffName) {
        const oldName = staffSubject.staffName;
        staffSubject.staffName = teacher.name || "Staff";
        await staffSubject.save();

        console.log(`✅ Updated: ${staffSubject.subjectCode} - ${staffSubject.subjectName}`);
        console.log(`   Old: "${oldName}" → New: "${teacher.name}"`);
        console.log(`   Staff Email: ${teacher.email}\n`);
        updatedCount++;
      } else {
        console.log(`⏭️  Skipped: ${staffSubject.subjectCode} - Already has name "${staffSubject.staffName}"`);
        skippedCount++;
      }
    }

    console.log("\n" + "=".repeat(60));
    console.log("📊 SUMMARY:");
    console.log(`   Total staff subjects: ${staffSubjects.length}`);
    console.log(`   Updated: ${updatedCount}`);
    console.log(`   Skipped: ${skippedCount}`);
    console.log("=".repeat(60));

    process.exit(0);
  } catch (error) {
    console.error("❌ Error updating staff names:", error);
    process.exit(1);
  }
}

updateStaffNames();

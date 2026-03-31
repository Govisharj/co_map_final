const mongoose = require("mongoose");
require("dotenv").config();

const StaffSubject = require("../models/StaffSubject");
const Enrollment = require("../models/Enrollment");

async function updateStudentCounts() {
  try {
    console.log("🔄 Starting to update student counts in StaffSubject records...");
    console.log("📊 This will recalculate student counts based on actual enrollment data\n");

    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping");
    console.log("✅ Connected to MongoDB\n");

    // Get all staff subjects
    const staffSubjects = await StaffSubject.find({});
    console.log(`📚 Found ${staffSubjects.length} staff subjects to update\n`);

    let updatedCount = 0;
    let totalStudentsFound = 0;

    // Update each staff subject's student count
    for (const subject of staffSubjects) {
      try {
        // Count actual enrollments for this subject
        const actualCount = await Enrollment.countDocuments({ subjectId: subject._id });
        const oldCount = subject.studentCount || 0;

        // Update the student count
        await StaffSubject.findByIdAndUpdate(subject._id, {
          studentCount: actualCount,
          updatedAt: Date.now()
        });

        console.log(`📋 ${subject.subjectCode} - ${subject.subjectName} (${subject.section})`);
        console.log(`   Old count: ${oldCount} → New count: ${actualCount}`);
        
        if (oldCount !== actualCount) {
          updatedCount++;
        }
        totalStudentsFound += actualCount;

      } catch (error) {
        console.log(`⚠️  Error updating ${subject.subjectCode}: ${error.message}`);
      }
    }

    console.log("\n" + "=".repeat(60));
    console.log(`📊 SUMMARY:`);
    console.log(`   • Staff subjects processed: ${staffSubjects.length}`);
    console.log(`   • Records updated: ${updatedCount}`);
    console.log(`   • Total students found: ${totalStudentsFound}`);
    console.log("=".repeat(60));
    
    if (totalStudentsFound === 0) {
      console.log("\n✅ All student counts have been reset to 0!");
      console.log("🎯 The dashboard should now show correct counts.");
    } else {
      console.log(`\n✅ Student counts updated! Found ${totalStudentsFound} total enrollments.`);
    }

    // Close connection
    await mongoose.connection.close();
    console.log("\n🔌 Database connection closed");

  } catch (error) {
    console.error("❌ Error updating student counts:", error);
    process.exit(1);
  }
}

// Run the script
updateStudentCounts();
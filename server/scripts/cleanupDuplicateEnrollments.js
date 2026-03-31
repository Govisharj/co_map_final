const mongoose = require("mongoose");
const StaffSubject = require("../models/StaffSubject");
const Enrollment = require("../models/Enrollment");
const Student = require("../models/Student");
require("dotenv").config();

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping")
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.log("❌ MongoDB Error:", err));

async function cleanupDuplicateEnrollments() {
  try {
    console.log("🧹 CLEANING UP DUPLICATE ENROLLMENTS");
    console.log("=".repeat(80));
    
    // Get all Seetha's subjects
    const seethaSubjects = await StaffSubject.find({ staffName: "Seetha" });
    console.log(`📚 Found ${seethaSubjects.length} subjects for Seetha`);
    
    // Keep only Database Section A enrollments, clear all others
    const dbSectionA = seethaSubjects.find(s => s.subjectCode === "CS503" && s.section === "A");
    
    if (!dbSectionA) {
      console.log("❌ Database Section A not found");
      return;
    }
    
    console.log(`✅ Keeping Database Section A: ${dbSectionA._id}`);
    console.log(`   - Subject: ${dbSectionA.subjectCode} - ${dbSectionA.subjectName} (Section ${dbSectionA.section})`);
    
    // Clear all other subjects
    for (const subject of seethaSubjects) {
      if (subject._id.toString() !== dbSectionA._id.toString()) {
        console.log(`\n🧹 Clearing ${subject.subjectCode} - ${subject.subjectName} (Section ${subject.section})`);
        
        // Count current enrollments
        const currentCount = await Enrollment.countDocuments({ subjectId: subject._id });
        console.log(`   - Current enrollments: ${currentCount}`);
        
        // Delete all enrollments
        const deleteResult = await Enrollment.deleteMany({ subjectId: subject._id });
        console.log(`   - Deleted: ${deleteResult.deletedCount} enrollments`);
        
        // Update student count
        await StaffSubject.findByIdAndUpdate(subject._id, {
          studentCount: 0,
          updatedAt: new Date()
        });
        
        console.log(`   ✅ Cleared successfully`);
      }
    }
    
    // Verify Database Section A is intact
    const dbEnrollmentCount = await Enrollment.countDocuments({ subjectId: dbSectionA._id });
    console.log(`\n✅ Database Section A verification: ${dbEnrollmentCount} enrollments remaining`);
    
    // Update Database Section A student count
    await StaffSubject.findByIdAndUpdate(dbSectionA._id, {
      studentCount: dbEnrollmentCount,
      updatedAt: new Date()
    });
    
    console.log("\n🎉 CLEANUP COMPLETE!");
    console.log("✅ Database Section A: Preserved");
    console.log("✅ All other subjects: Cleared");
    console.log("✅ Ready for fresh uploads");
    
  } catch (error) {
    console.error("❌ Error cleaning up:", error);
  } finally {
    mongoose.connection.close();
  }
}

cleanupDuplicateEnrollments();
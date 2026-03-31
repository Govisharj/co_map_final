const mongoose = require("mongoose");
require("dotenv").config();

const Enrollment = require("../models/Enrollment");
const StaffSubject = require("../models/StaffSubject");
const Student = require("../models/Student");

async function checkEnrollments() {
  try {
    console.log("🔍 Checking enrollments in database...\n");

    await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping");
    console.log("✅ Connected to MongoDB\n");

    // Get all staff subjects
    const staffSubjects = await StaffSubject.find().select('_id subjectCode subjectName section staffName');
    console.log(`📚 Found ${staffSubjects.length} StaffSubjects:\n`);
    
    for (const ss of staffSubjects) {
      console.log(`  - ${ss.subjectCode} (${ss.subjectName}) - Section ${ss.section} - Staff: ${ss.staffName}`);
      console.log(`    StaffSubject ID: ${ss._id}`);
      
      // Get enrollments for this staff subject
      const enrollments = await Enrollment.find({ subjectId: ss._id }).populate('studentId');
      console.log(`    👥 ${enrollments.length} students enrolled`);
      
      if (enrollments.length > 0) {
        console.log(`    📋 Students:`);
        enrollments.slice(0, 5).forEach(e => {
          console.log(`       - ${e.studentId.regNo}: ${e.studentId.name}`);
        });
        if (enrollments.length > 5) {
          console.log(`       ... and ${enrollments.length - 5} more`);
        }
      }
      console.log('');
    }

    // Check for orphaned enrollments (pointing to non-existent subjects)
    const allEnrollments = await Enrollment.find();
    console.log(`\n📊 Total enrollments in database: ${allEnrollments.length}`);
    
    const staffSubjectIds = staffSubjects.map(ss => ss._id.toString());
    const orphaned = allEnrollments.filter(e => !staffSubjectIds.includes(e.subjectId.toString()));
    
    if (orphaned.length > 0) {
      console.log(`\n⚠️  Found ${orphaned.length} orphaned enrollments (pointing to non-existent subjects):`);
      orphaned.forEach(e => {
        console.log(`   - Enrollment ${e._id} points to subject ${e.subjectId}`);
      });
    }

    await mongoose.connection.close();
    console.log("\n🔌 Database connection closed");

  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
}

checkEnrollments();

const mongoose = require("mongoose");
require("dotenv").config();

const SATMarks = require("../models/SATMarks");
const StaffSubject = require("../models/StaffSubject");
const Student = require("../models/Student");

async function clearAllDatabaseSATMarks() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping");
    console.log("✅ Connected to MongoDB");

    // Find all Database Section A subjects
    const databaseSubjects = await StaffSubject.find({
      subjectName: { $regex: /database/i },
      section: "A"
    });

    console.log(`\n📚 Found ${databaseSubjects.length} Database Section A subjects:`);
    databaseSubjects.forEach(subject => {
      console.log(`   - ${subject._id}: ${subject.subjectCode} - ${subject.subjectName} (Section ${subject.section})`);
    });

    // Get all SAT marks and check which subject they belong to
    const allSATMarks = await SATMarks.find({}).populate("studentId", "name regNo");
    console.log(`\n📊 Total SAT marks in system: ${allSATMarks.length}`);

    // Group by subject ID
    const marksBySubject = {};
    for (let mark of allSATMarks) {
      if (!marksBySubject[mark.subjectId]) {
        marksBySubject[mark.subjectId] = [];
      }
      marksBySubject[mark.subjectId].push(mark);
    }

    console.log(`\n🔍 SAT marks grouped by subject:`);
    for (let subjectId in marksBySubject) {
      const subject = await StaffSubject.findById(subjectId);
      const marks = marksBySubject[subjectId];
      console.log(`   - ${subjectId}: ${subject?.subjectCode || 'Unknown'} - ${subject?.subjectName || 'Unknown'} (Section ${subject?.section || 'Unknown'}) - ${marks.length} marks`);
    }

    // Clear all SAT marks for Database subjects
    let totalDeleted = 0;
    for (let subjectId in marksBySubject) {
      const subject = await StaffSubject.findById(subjectId);
      if (subject && subject.subjectName.toLowerCase().includes('database') && subject.section === 'A') {
        console.log(`\n🗑️  Clearing SAT marks for ${subject.subjectCode} - ${subject.subjectName} (Section ${subject.section})`);
        const deleteResult = await SATMarks.deleteMany({ subjectId: subjectId });
        console.log(`   ✅ Deleted ${deleteResult.deletedCount} SAT marks`);
        totalDeleted += deleteResult.deletedCount;
      }
    }

    console.log(`\n🎯 Total SAT marks cleared: ${totalDeleted}`);
    console.log(`✅ Database Section A SAT marks cleared! You can now reupload.`);

  } catch (error) {
    console.error("❌ Error clearing SAT marks:", error);
  } finally {
    await mongoose.connection.close();
    console.log("\n🔌 Database connection closed");
  }
}

// Run the script
clearAllDatabaseSATMarks();
const mongoose = require("mongoose");
require("dotenv").config();

const SATMarks = require("../models/SATMarks");
const StaffSubject = require("../models/StaffSubject");
const Student = require("../models/Student"); // Add Student model

async function checkAllSATMarks() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping");
    console.log("✅ Connected to MongoDB");

    // Check all SAT marks in the system
    const allSATMarks = await SATMarks.find({}).populate("studentId", "name regNo");
    console.log(`\n📊 Total SAT marks in system: ${allSATMarks.length}`);

    if (allSATMarks.length > 0) {
      console.log("\n🔍 SAT marks found:");
      for (let mark of allSATMarks) {
        const subject = await StaffSubject.findById(mark.subjectId);
        console.log(`   - ${mark.studentId?.name || 'Unknown'} (${mark.studentId?.regNo || 'No RegNo'}) - ${subject?.subjectName || 'Unknown Subject'} Section ${subject?.section || 'Unknown'} - Total: ${mark.total}`);
      }
    } else {
      console.log("ℹ️  No SAT marks found in the entire system");
    }

    // Also check all subjects to see which ones exist
    console.log("\n📚 Available subjects:");
    const allSubjects = await StaffSubject.find({}).select("subjectName subjectCode section");
    allSubjects.forEach(subject => {
      console.log(`   - ${subject.subjectCode} - ${subject.subjectName} (Section ${subject.section})`);
    });

  } catch (error) {
    console.error("❌ Error checking SAT marks:", error);
  } finally {
    await mongoose.connection.close();
    console.log("\n🔌 Database connection closed");
  }
}

// Run the script
checkAllSATMarks();
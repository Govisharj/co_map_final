const mongoose = require("mongoose");
require("dotenv").config();

const SATMarks = require("../models/SATMarks");
const StaffSubject = require("../models/StaffSubject");

async function clearSATMarks() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping");
    console.log("✅ Connected to MongoDB");

    // Find Database Section A subject
    const databaseSubject = await StaffSubject.findOne({
      subjectName: { $regex: /database/i },
      section: "A"
    });

    if (!databaseSubject) {
      console.log("❌ Database Section A subject not found");
      console.log("\n🔍 Available subjects:");
      const allSubjects = await StaffSubject.find({}).select("subjectName subjectCode section");
      allSubjects.forEach(subject => {
        console.log(`   - ${subject.subjectCode} - ${subject.subjectName} (Section ${subject.section})`);
      });
      return;
    }

    console.log(`\n📚 Found subject: ${databaseSubject.subjectCode} - ${databaseSubject.subjectName} (Section ${databaseSubject.section})`);
    console.log(`📋 Subject ID: ${databaseSubject._id}`);

    // Check existing SAT marks
    const existingMarks = await SATMarks.find({ subjectId: databaseSubject._id });
    console.log(`\n📊 Found ${existingMarks.length} existing SAT marks for this subject`);

    if (existingMarks.length > 0) {
      console.log("\n🗑️  Clearing SAT marks...");
      
      // Delete all SAT marks for this subject
      const deleteResult = await SATMarks.deleteMany({ subjectId: databaseSubject._id });
      
      console.log(`✅ Successfully deleted ${deleteResult.deletedCount} SAT marks records`);
      console.log(`\n🎯 Database Section A SAT marks cleared! You can now reupload.`);
    } else {
      console.log("ℹ️  No SAT marks found to clear for this subject");
    }

  } catch (error) {
    console.error("❌ Error clearing SAT marks:", error);
  } finally {
    await mongoose.connection.close();
    console.log("\n🔌 Database connection closed");
  }
}

// Run the script
clearSATMarks();
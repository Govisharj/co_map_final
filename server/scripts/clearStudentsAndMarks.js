const mongoose = require("mongoose");
require("dotenv").config();

// Import all models for students and marks
const Student = require("../models/Student");
const CATMarks = require("../models/CATMarks");
const SATMarks = require("../models/SATMarks");
const AssignmentResult = require("../models/AssignmentResult");
const EndSemResult = require("../models/EndSemResult");
const Enrollment = require("../models/Enrollment");
const COAttainmentResult = require("../models/COAttainmentResult");

async function clearStudentsAndMarks() {
  try {
    console.log("🔄 Starting to clear all students and marks data from database...");
    console.log("⚠️  WARNING: This will delete ALL students and ALL marks data!");
    console.log("⚠️  This includes: Students, CAT Marks, SAT Marks, Assignment Results, EndSem Results, Enrollments, and CO Attainment Results\n");

    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping");
    console.log("✅ Connected to MongoDB\n");

    // Collections to clear with their models
    const collections = [
      { name: "Students", model: Student },
      { name: "CAT Marks", model: CATMarks },
      { name: "SAT Marks", model: SATMarks },
      { name: "Assignment Results", model: AssignmentResult },
      { name: "EndSem Results", model: EndSemResult },
      { name: "Enrollments", model: Enrollment },
      { name: "CO Attainment Results", model: COAttainmentResult }
    ];

    let totalDeleted = 0;

    // Clear each collection
    for (const collection of collections) {
      try {
        const countBefore = await collection.model.countDocuments();
        console.log(`📊 ${collection.name}: Found ${countBefore} documents`);
        
        if (countBefore > 0) {
          const result = await collection.model.deleteMany({});
          console.log(`✅ ${collection.name}: Deleted ${result.deletedCount} documents`);
          totalDeleted += result.deletedCount;
        } else {
          console.log(`ℹ️  ${collection.name}: No documents to delete`);
        }
      } catch (error) {
        console.log(`⚠️  ${collection.name}: Error - ${error.message}`);
      }
    }

    console.log("\n" + "=".repeat(60));
    console.log(`📊 SUMMARY: Total documents deleted: ${totalDeleted}`);
    console.log("=".repeat(60));
    
    if (totalDeleted > 0) {
      console.log("\n✅ All students and marks data cleared successfully!");
      console.log("📦 Collections are still intact and ready for new data.");
      console.log("\n🎯 You can now:");
      console.log("   • Upload new student data");
      console.log("   • Upload new CAT marks");
      console.log("   • Upload new SAT marks");
      console.log("   • Upload new assignment results");
      console.log("   • Upload new EndSem results");
    } else {
      console.log("\n📭 No data was found to delete. Database is already clean.");
    }

    // Close connection
    await mongoose.connection.close();
    console.log("\n🔌 Database connection closed");

  } catch (error) {
    console.error("❌ Error clearing students and marks data:", error);
    process.exit(1);
  }
}

// Run the script
clearStudentsAndMarks();
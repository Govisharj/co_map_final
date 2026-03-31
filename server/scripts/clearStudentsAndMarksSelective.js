const mongoose = require("mongoose");
require("dotenv").config();

// Import all models
const Student = require("../models/Student");
const CATMarks = require("../models/CATMarks");
const SATMarks = require("../models/SATMarks");
const AssignmentResult = require("../models/AssignmentResult");
const EndSemResult = require("../models/EndSemResult");
const Enrollment = require("../models/Enrollment");
const COAttainmentResult = require("../models/COAttainmentResult");
const StaffSubject = require("../models/StaffSubject");

async function clearStudentsAndMarksSelective() {
  try {
    console.log("🔄 Starting selective cleanup of students and marks data...");
    console.log("📋 This script allows you to clear data by department, regulation, or subject\n");

    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping");
    console.log("✅ Connected to MongoDB\n");

    // Get command line arguments
    const args = process.argv.slice(2);
    let filter = {};
    let description = "ALL";

    if (args.length > 0) {
      const filterType = args[0];
      const filterValue = args[1];

      switch (filterType) {
        case "--department":
        case "-d":
          filter.department = filterValue;
          description = `Department: ${filterValue}`;
          break;
        case "--regulation":
        case "-r":
          filter.regulation = filterValue;
          description = `Regulation: ${filterValue}`;
          break;
        case "--year":
        case "-y":
          filter.yearLevel = parseInt(filterValue);
          description = `Year Level: ${filterValue}`;
          break;
        case "--section":
        case "-s":
          filter.section = filterValue;
          description = `Section: ${filterValue}`;
          break;
        default:
          console.log("❌ Invalid filter type. Use:");
          console.log("   --department <dept>  : Clear by department");
          console.log("   --regulation <reg>   : Clear by regulation");
          console.log("   --year <year>        : Clear by year level");
          console.log("   --section <section>  : Clear by section");
          console.log("\nExample: node clearStudentsAndMarksSelective.js --department CSE");
          process.exit(1);
      }
    }

    console.log(`🎯 Filter: ${description}`);
    console.log(`📝 Filter criteria:`, filter);
    console.log("⚠️  WARNING: This will delete students and marks matching the filter!\n");

    // Collections to clear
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

    // Clear each collection with filter
    for (const collection of collections) {
      try {
        const countBefore = await collection.model.countDocuments(filter);
        console.log(`📊 ${collection.name}: Found ${countBefore} documents matching filter`);
        
        if (countBefore > 0) {
          const result = await collection.model.deleteMany(filter);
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
    console.log(`🎯 Filter applied: ${description}`);
    console.log("=".repeat(60));
    
    if (totalDeleted > 0) {
      console.log("\n✅ Filtered students and marks data cleared successfully!");
    } else {
      console.log("\n📭 No data matching the filter was found to delete.");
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
clearStudentsAndMarksSelective();
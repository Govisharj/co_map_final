const mongoose = require("mongoose");
require("dotenv").config();

// Import all models
const Teacher = require("../models/teacher");
const Student = require("../models/Student");
const Subject = require("../models/Subject");
const BaseSubject = require("../models/BaseSubject");
const StaffSubject = require("../models/StaffSubject");
const Regulation = require("../models/Regulation");
const Assessment = require("../models/Assessment");
const AssignmentResult = require("../models/AssignmentResult");
const AssignmentUpload = require("../models/AssignmentUpload");
const COMapping = require("../models/COMapping");
const EndSemCOMapping = require("../models/EndSemCOMapping");
const EndSemResult = require("../models/EndSemResult");
const EndSemUpload = require("../models/EndSemUpload");
const Enrollment = require("../models/Enrollment");
const InternalAbsentee = require("../models/InternalAbsentee");
const SATMarks = require("../models/SATMarks");

async function clearAllData() {
  try {
    console.log("🔄 Starting to clear all data from database...");
    console.log("⚠️  WARNING: This will delete ALL data from ALL collections!");
    console.log("⚠️  Collections will remain, only data will be deleted.\n");

    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping");
    console.log("✅ Connected to MongoDB\n");

    // Clear all collections
    const collections = [
      { name: "Teachers", model: Teacher },
      { name: "Students", model: Student },
      { name: "Subjects (Old)", model: Subject },
      { name: "BaseSubjects", model: BaseSubject },
      { name: "StaffSubjects", model: StaffSubject },
      { name: "Regulations", model: Regulation },
      { name: "Assessments", model: Assessment },
      { name: "AssignmentResults", model: AssignmentResult },
      { name: "AssignmentUploads", model: AssignmentUpload },
      { name: "COMappings", model: COMapping },
      { name: "EndSemCOMappings", model: EndSemCOMapping },
      { name: "EndSemResults", model: EndSemResult },
      { name: "EndSemUploads", model: EndSemUpload },
      { name: "Enrollments", model: Enrollment },
      { name: "InternalAbsentees", model: InternalAbsentee },
      { name: "SATMarks", model: SATMarks }
    ];

    let totalDeleted = 0;

    for (const collection of collections) {
      try {
        const result = await collection.model.deleteMany({});
        console.log(`✅ ${collection.name}: Deleted ${result.deletedCount} documents`);
        totalDeleted += result.deletedCount;
      } catch (error) {
        console.log(`⚠️  ${collection.name}: ${error.message}`);
      }
    }

    console.log("\n" + "=".repeat(50));
    console.log(`📊 Total documents deleted: ${totalDeleted}`);
    console.log("=".repeat(50));
    console.log("\n✅ All data cleared successfully!");
    console.log("📦 Collections are still intact and ready for new data.\n");

    // Close connection
    await mongoose.connection.close();
    console.log("🔌 Database connection closed");

  } catch (error) {
    console.error("❌ Error clearing data:", error);
    process.exit(1);
  }
}

// Run the script
clearAllData();

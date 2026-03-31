const mongoose = require("mongoose");
require("dotenv").config({ path: "../.env" });

const StaffSubject = require("../models/StaffSubject");
const BaseSubject = require("../models/BaseSubject");

async function checkPython() {
  try {
    console.log("🔄 Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping");
    console.log("✅ Connected to MongoDB\n");

    // Find all CS6012 enrollments
    const pythonEnrollments = await StaffSubject.find({ 
      subjectCode: "CS6012" 
    });

    console.log(`📊 Found ${pythonEnrollments.length} CS6012 (Python) enrollments:\n`);
    console.log("=".repeat(80));

    pythonEnrollments.forEach((enrollment, index) => {
      console.log(`\n${index + 1}. ID: ${enrollment._id}`);
      console.log(`   Subject: ${enrollment.subjectCode} - ${enrollment.subjectName}`);
      console.log(`   Section: ${enrollment.section}`);
      console.log(`   Staff: ${enrollment.staffName} (${enrollment.staffEmail})`);
      console.log(`   Staff ID: ${enrollment.staffId}`);
      console.log(`   BaseSubject ID: ${enrollment.baseSubject}`);
      console.log(`   Active: ${enrollment.isActive}`);
    });

    console.log("\n" + "=".repeat(80));

    // Find the base subject
    const baseSubject = await BaseSubject.findOne({ subjectCode: "CS6012" });
    if (baseSubject) {
      console.log("\n📚 Base Subject Info:");
      console.log(`   ID: ${baseSubject._id}`);
      console.log(`   Code: ${baseSubject.subjectCode}`);
      console.log(`   Name: ${baseSubject.subjectName}`);
      console.log(`   Department: ${baseSubject.department}`);
      console.log(`   Regulation: ${baseSubject.regulation}`);
      console.log(`   Active: ${baseSubject.isActive}`);
    }

    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
}

checkPython();

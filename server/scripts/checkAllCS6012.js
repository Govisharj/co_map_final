const mongoose = require("mongoose");
require("dotenv").config({ path: "../.env" });

const StaffSubject = require("../models/StaffSubject");

async function checkAll() {
  try {
    console.log("🔄 Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping");
    console.log("✅ Connected to MongoDB\n");

    // Find ALL CS6012 enrollments (including inactive)
    const allEnrollments = await StaffSubject.find({ 
      subjectCode: "CS6012"
    });

    console.log(`📊 Found ${allEnrollments.length} CS6012 enrollments (including inactive):\n`);
    console.log("=".repeat(80));

    allEnrollments.forEach((enrollment, index) => {
      console.log(`\n${index + 1}. ID: ${enrollment._id}`);
      console.log(`   Section: ${enrollment.section}`);
      console.log(`   Staff: ${enrollment.staffName} (${enrollment.staffEmail})`);
      console.log(`   Staff ID: ${enrollment.staffId}`);
      console.log(`   BaseSubject ID: ${enrollment.baseSubject}`);
      console.log(`   Active: ${enrollment.isActive}`);
      console.log(`   Created: ${enrollment.enrolledAt}`);
    });

    console.log("\n" + "=".repeat(80));

    // Group by section
    const bySection = {};
    allEnrollments.forEach(e => {
      if (!bySection[e.section]) {
        bySection[e.section] = [];
      }
      bySection[e.section].push({
        staff: e.staffEmail,
        active: e.isActive
      });
    });

    console.log("\n📋 Summary by Section:");
    console.log("=".repeat(80));
    Object.keys(bySection).sort().forEach(section => {
      console.log(`\nSection ${section}:`);
      bySection[section].forEach(info => {
        console.log(`   - ${info.staff} (${info.active ? 'ACTIVE' : 'INACTIVE'})`);
      });
    });
    console.log("=".repeat(80));

    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
}

checkAll();

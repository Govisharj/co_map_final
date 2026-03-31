const mongoose = require("mongoose");
require("dotenv").config({ path: "../.env" });

const StaffSubject = require("../models/StaffSubject");
const BaseSubject = require("../models/BaseSubject");

async function checkEnrollments() {
  try {
    console.log("🔄 Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping");
    console.log("✅ Connected to MongoDB\n");

    // Get the base subject for CS6012
    const baseSubject = await BaseSubject.findOne({ subjectCode: "CS6012" });
    
    if (!baseSubject) {
      console.log("❌ CS6012 base subject not found");
      process.exit(1);
    }

    console.log("📚 Base Subject:");
    console.log(`   ID: ${baseSubject._id}`);
    console.log(`   Code: ${baseSubject.subjectCode}`);
    console.log(`   Name: ${baseSubject.subjectName}\n`);

    // Find all enrollments for this base subject
    const enrollments = await StaffSubject.find({ 
      baseSubject: baseSubject._id 
    });

    console.log(`📊 Found ${enrollments.length} enrollments for CS6012:\n`);
    console.log("=".repeat(80));

    enrollments.forEach((enrollment, index) => {
      console.log(`\n${index + 1}. Enrollment ID: ${enrollment._id}`);
      console.log(`   Section: ${enrollment.section}`);
      console.log(`   Staff: ${enrollment.staffName} (${enrollment.staffEmail})`);
      console.log(`   Staff ID: ${enrollment.staffId}`);
      console.log(`   Active: ${enrollment.isActive}`);
    });

    console.log("\n" + "=".repeat(80));

    // Group by staff
    const byStaff = {};
    enrollments.forEach(e => {
      if (!byStaff[e.staffEmail]) {
        byStaff[e.staffEmail] = [];
      }
      byStaff[e.staffEmail].push(e.section);
    });

    console.log("\n📋 Summary by Staff:");
    console.log("=".repeat(80));
    Object.keys(byStaff).forEach(email => {
      console.log(`${email}: Sections [${byStaff[email].join(', ')}]`);
    });
    console.log("=".repeat(80));

    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
}

checkEnrollments();

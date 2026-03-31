const mongoose = require("mongoose");
require("dotenv").config({ path: "../.env" });

const StaffSubject = require("../models/StaffSubject");
const Teacher = require("../models/teacher");

async function checkHema() {
  try {
    console.log("🔄 Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping");
    console.log("✅ Connected to MongoDB\n");

    // Find Hema
    const hema = await Teacher.findOne({ email: "hema.staff.cse@ssn.edu.in" });
    
    if (!hema) {
      console.log("❌ Hema not found");
      process.exit(1);
    }

    console.log("👤 Staff Info:");
    console.log(`   ID: ${hema._id}`);
    console.log(`   Name: ${hema.name}`);
    console.log(`   Email: ${hema.email}\n`);

    // Find all Hema's enrollments
    const enrollments = await StaffSubject.find({ 
      staffId: hema._id 
    });

    console.log(`📊 Hema has ${enrollments.length} total enrollments:\n`);
    console.log("=".repeat(80));

    enrollments.forEach((enrollment, index) => {
      console.log(`\n${index + 1}. ID: ${enrollment._id}`);
      console.log(`   Subject: ${enrollment.subjectCode} - ${enrollment.subjectName}`);
      console.log(`   Section: ${enrollment.section}`);
      console.log(`   BaseSubject ID: ${enrollment.baseSubject}`);
      console.log(`   Active: ${enrollment.isActive}`);
      console.log(`   Students: ${enrollment.studentCount || 0}`);
    });

    console.log("\n" + "=".repeat(80));

    // Group by subject
    const bySubject = {};
    enrollments.forEach(e => {
      if (!bySubject[e.subjectCode]) {
        bySubject[e.subjectCode] = {
          name: e.subjectName,
          sections: []
        };
      }
      bySubject[e.subjectCode].sections.push(e.section);
    });

    console.log("\n📋 Summary by Subject:");
    console.log("=".repeat(80));
    Object.keys(bySubject).forEach(code => {
      const subject = bySubject[code];
      console.log(`${code} (${subject.name}): Sections [${subject.sections.join(', ')}]`);
    });
    console.log("=".repeat(80));

    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
}

checkHema();

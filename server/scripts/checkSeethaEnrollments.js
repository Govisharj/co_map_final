const mongoose = require("mongoose");
require("dotenv").config({ path: "../.env" });

const StaffSubject = require("../models/StaffSubject");
const Teacher = require("../models/teacher");

async function checkSeetha() {
  try {
    console.log("🔄 Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping");
    console.log("✅ Connected to MongoDB\n");

    // Find Seetha
    const seetha = await Teacher.findOne({ email: "seetha.staff.cse@ssn.edu.in" });
    
    if (!seetha) {
      console.log("❌ Seetha not found");
      process.exit(1);
    }

    console.log("👤 Staff Info:");
    console.log(`   ID: ${seetha._id}`);
    console.log(`   Name: ${seetha.name}`);
    console.log(`   Email: ${seetha.email}\n`);

    // Find all Seetha's enrollments
    const enrollments = await StaffSubject.find({ 
      staffId: seetha._id 
    });

    console.log(`📊 Seetha has ${enrollments.length} total enrollments:\n`);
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

    // Check specifically for CS6012
    const cs6012 = enrollments.filter(e => e.subjectCode === "CS6012");
    console.log(`\n🔍 CS6012 Enrollments: ${cs6012.length}`);
    cs6012.forEach(e => {
      console.log(`   - Section ${e.section} (ID: ${e._id})`);
    });

    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
}

checkSeetha();

const mongoose = require("mongoose");
require("dotenv").config({ path: "../.env" });

const StaffSubject = require("../models/StaffSubject");
const BaseSubject = require("../models/BaseSubject");
const Teacher = require("../models/teacher");

async function checkEnrollments() {
  try {
    console.log("🔄 Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping");
    console.log("✅ Connected to MongoDB\n");

    // Get all staff subjects
    const staffSubjects = await StaffSubject.find({});

    console.log(`📊 Total StaffSubject records: ${staffSubjects.length}\n`);

    if (staffSubjects.length === 0) {
      console.log("No staff subjects found.");
      process.exit(0);
    }

    console.log("=" .repeat(80));
    staffSubjects.forEach((subject, index) => {
      console.log(`\n${index + 1}. StaffSubject ID: ${subject._id}`);
      console.log(`   Subject Code: ${subject.subjectCode}`);
      console.log(`   Subject Name: ${subject.subjectName}`);
      console.log(`   Section: ${subject.section}`);
      console.log(`   Staff Name: ${subject.staffName}`);
      console.log(`   Staff Email: ${subject.staffEmail}`);
      console.log(`   BaseSubject ID: ${subject.baseSubject}`);
      console.log(`   Staff ID: ${subject.staffId}`);
      console.log(`   Student Count: ${subject.studentCount || 0}`);
      console.log(`   Active: ${subject.isActive}`);
    });
    console.log("\n" + "=".repeat(80));

    // Group by staff and subject
    const grouped = {};
    staffSubjects.forEach(subject => {
      const key = `${subject.staffEmail}_${subject.subjectCode}`;
      if (!grouped[key]) {
        grouped[key] = [];
      }
      grouped[key].push(subject.section);
    });

    console.log("\n📋 SUMMARY BY STAFF AND SUBJECT:");
    console.log("=".repeat(80));
    Object.keys(grouped).forEach(key => {
      const [email, code] = key.split('_');
      console.log(`${email} - ${code}: Sections [${grouped[key].join(', ')}]`);
    });
    console.log("=".repeat(80));

    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
}

checkEnrollments();

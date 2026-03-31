const mongoose = require("mongoose");
const EndSemCOMapping = require("../models/EndSemCOMapping");
const StaffSubject = require("../models/StaffSubject");
require("dotenv").config();

async function checkEndSemMappings() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB");

    // Check all EndSem CO mappings
    const mappings = await EndSemCOMapping.find({});
    console.log(`📊 Found ${mappings.length} EndSem CO mappings:`);
    
    mappings.forEach((mapping, index) => {
      console.log(`\n${index + 1}. EndSem CO Mapping:`);
      console.log(`   ID: ${mapping._id}`);
      console.log(`   Subject ID: ${mapping.subjectId}`);
      console.log(`   Regulation: ${mapping.regulation}`);
      console.log(`   Academic Year: ${mapping.academicYear}`);
      console.log(`   Section: ${mapping.section}`);
      console.log(`   CO Count: ${mapping.coCount}`);
      console.log(`   Created: ${mapping.createdAt}`);
      console.log(`   Updated: ${mapping.updatedAt}`);
    });

    // Check all staff subjects for comparison
    const subjects = await StaffSubject.find({});
    console.log(`\n📚 Found ${subjects.length} staff subjects:`);
    
    subjects.forEach((subject, index) => {
      console.log(`\n${index + 1}. Staff Subject:`);
      console.log(`   ID: ${subject._id}`);
      console.log(`   Code: ${subject.subjectCode}`);
      console.log(`   Name: ${subject.subjectName}`);
      console.log(`   Regulation: ${subject.regulation}`);
      console.log(`   Academic Year: ${subject.academicYear}`);
      console.log(`   Section: ${subject.section}`);
    });

  } catch (error) {
    console.error("❌ Error:", error.message);
  } finally {
    await mongoose.disconnect();
    console.log("\n🔌 Disconnected from MongoDB");
  }
}

checkEndSemMappings();
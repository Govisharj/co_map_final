const mongoose = require("mongoose");
const Enrollment = require("../models/Enrollment");
require("dotenv").config();

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping")
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.log("❌ MongoDB Error:", err));

async function checkIndexes() {
  try {
    console.log("🔍 CHECKING ENROLLMENT INDEXES");
    console.log("=".repeat(50));
    
    const indexes = await Enrollment.collection.getIndexes();
    console.log("📊 Enrollment Indexes:");
    console.log(JSON.stringify(indexes, null, 2));
    
    // Check if the unique index is working
    console.log("\n🔍 TESTING UNIQUE INDEX:");
    
    // Try to create duplicate enrollment (should fail)
    const testSubjectId = "69c2a081390cddd278516c19"; // DAV Section B
    const testStudentId = "69af07c05f5ac0bd1ada5878"; // Jeya Sangavi
    
    console.log(`Testing duplicate enrollment for Subject: ${testSubjectId}, Student: ${testStudentId}`);
    
    try {
      const enrollment1 = await Enrollment.create({
        subjectId: testSubjectId,
        studentId: testStudentId,
        enrolledBy: "69afac4ccea35b1ae55f7417"
      });
      console.log(`✅ First enrollment created: ${enrollment1._id}`);
      
      // Try to create duplicate (should fail)
      const enrollment2 = await Enrollment.create({
        subjectId: testSubjectId,
        studentId: testStudentId,
        enrolledBy: "69afac4ccea35b1ae55f7417"
      });
      console.log(`❌ DUPLICATE ENROLLMENT CREATED: ${enrollment2._id} - THIS SHOULD NOT HAPPEN!`);
      
    } catch (error) {
      if (error.code === 11000) {
        console.log("✅ Unique index working correctly - duplicate enrollment prevented");
      } else {
        console.log("❌ Unexpected error:", error.message);
      }
    }
    
  } catch (error) {
    console.error("❌ Error checking indexes:", error);
  } finally {
    mongoose.connection.close();
  }
}

checkIndexes();
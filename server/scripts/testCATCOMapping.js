const mongoose = require("mongoose");
const StaffSubject = require("../models/StaffSubject");
const CATCOMapping = require("../models/CATCOMapping");
require("dotenv").config();

async function testCATCOMapping() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB");

    // Find a staff subject to test with
    const staffSubject = await StaffSubject.findOne();
    if (!staffSubject) {
      console.log("❌ No staff subjects found. Please enroll in a subject first.");
      return;
    }

    console.log(`📚 Testing with subject: ${staffSubject.subjectCode} - ${staffSubject.subjectName} (Section ${staffSubject.section})`);

    // Test creating CAT 1 CO mapping
    const testMapping1 = {
      "1": 1, "2": 2, "3": 1, "4": 2,  // Part A
      "5": 3, "6": 1, "7": 2,          // Part B  
      "8": 3, "9": 1, "10": 2, "11": 3 // Part C
    };

    const catMapping1 = new CATCOMapping({
      subjectId: staffSubject._id,
      catNumber: 1,
      regulation: staffSubject.regulation,
      department: staffSubject.department,
      academicYear: staffSubject.academicYear,
      yearLevel: staffSubject.yearLevel,
      section: staffSubject.section,
      coCount: 3,
      mapping: testMapping1,
      createdBy: staffSubject.staffId
    });

    await catMapping1.save();
    console.log("✅ CAT 1 CO mapping created successfully");

    // Test creating CAT 2 CO mapping
    const testMapping2 = {
      "1": 2, "2": 1, "3": 3, "4": 1,  // Part A
      "5": 2, "6": 3, "7": 1,          // Part B  
      "8": 2, "9": 3, "10": 1, "11": 2 // Part C
    };

    const catMapping2 = new CATCOMapping({
      subjectId: staffSubject._id,
      catNumber: 2,
      regulation: staffSubject.regulation,
      department: staffSubject.department,
      academicYear: staffSubject.academicYear,
      yearLevel: staffSubject.yearLevel,
      section: staffSubject.section,
      coCount: 3,
      mapping: testMapping2,
      createdBy: staffSubject.staffId
    });

    await catMapping2.save();
    console.log("✅ CAT 2 CO mapping created successfully");

    // Test fetching CAT 1 mapping
    const fetchedMapping1 = await CATCOMapping.findOne({
      subjectId: staffSubject._id,
      catNumber: 1,
      regulation: staffSubject.regulation,
      academicYear: staffSubject.academicYear,
      section: staffSubject.section
    });

    if (fetchedMapping1) {
      console.log("✅ CAT 1 CO mapping fetched successfully");
      console.log(`   CO Count: ${fetchedMapping1.coCount}`);
      console.log(`   Mapping: ${JSON.stringify(Object.fromEntries(fetchedMapping1.mapping))}`);
    }

    // Test fetching CAT 2 mapping
    const fetchedMapping2 = await CATCOMapping.findOne({
      subjectId: staffSubject._id,
      catNumber: 2,
      regulation: staffSubject.regulation,
      academicYear: staffSubject.academicYear,
      section: staffSubject.section
    });

    if (fetchedMapping2) {
      console.log("✅ CAT 2 CO mapping fetched successfully");
      console.log(`   CO Count: ${fetchedMapping2.coCount}`);
      console.log(`   Mapping: ${JSON.stringify(Object.fromEntries(fetchedMapping2.mapping))}`);
    }

    console.log("\n🎯 Both CAT 1 and CAT 2 mappings can coexist for the same subject!");

  } catch (error) {
    console.error("❌ Error:", error.message);
  } finally {
    await mongoose.disconnect();
    console.log("🔌 Disconnected from MongoDB");
  }
}

testCATCOMapping();
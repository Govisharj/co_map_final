const mongoose = require("mongoose");
const StaffSubject = require("../models/StaffSubject");
const Enrollment = require("../models/Enrollment");
require("dotenv").config();

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping")
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.log("❌ MongoDB Error:", err));

async function clearDAVSectionBStudents() {
  try {
    console.log("🧹 CLEARING DAV SECTION B STUDENTS");
    console.log("=".repeat(50));
    
    // Find DAV Section B
    const davSectionB = await StaffSubject.findOne({
      subjectCode: "CS2401",
      subjectName: "DAV", 
      section: "B",
      staffName: "Seetha"
    });
    
    if (!davSectionB) {
      console.log("❌ DAV Section B not found");
      return;
    }
    
    console.log(`📚 Found DAV Section B: ${davSectionB._id}`);
    
    // Count current enrollments
    const currentCount = await Enrollment.countDocuments({ subjectId: davSectionB._id });
    console.log(`👥 Current enrollments: ${currentCount}`);
    
    if (currentCount === 0) {
      console.log("✅ No enrollments to clear");
      return;
    }
    
    // Delete all enrollments for this subject
    const deleteResult = await Enrollment.deleteMany({ subjectId: davSectionB._id });
    console.log(`🗑️  Deleted ${deleteResult.deletedCount} enrollments`);
    
    // Update student count in StaffSubject
    await StaffSubject.findByIdAndUpdate(davSectionB._id, {
      studentCount: 0,
      updatedAt: Date.now()
    });
    
    console.log("✅ DAV Section B cleared successfully");
    console.log("🔄 Student count reset to 0");
    
  } catch (error) {
    console.error("❌ Error clearing DAV Section B:", error);
  } finally {
    mongoose.connection.close();
  }
}

clearDAVSectionBStudents();
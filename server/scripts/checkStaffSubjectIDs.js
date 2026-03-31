const mongoose = require("mongoose");
const StaffSubject = require("../models/StaffSubject");
require("dotenv").config();

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping")
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.log("❌ MongoDB Error:", err));

async function checkStaffSubjectIDs() {
  try {
    console.log("🔍 CHECKING ALL STAFF SUBJECTS FOR SEETHA");
    console.log("=".repeat(80));
    
    // Find all subjects for Seetha
    const seethaSubjects = await StaffSubject.find({ 
      staffName: "Seetha" 
    }).sort({ subjectCode: 1, section: 1 });
    
    console.log(`📚 Found ${seethaSubjects.length} subjects for Seetha:`);
    
    seethaSubjects.forEach((subject, index) => {
      console.log(`\n${index + 1}. StaffSubject ID: ${subject._id}`);
      console.log(`   - Subject: ${subject.subjectCode} - ${subject.subjectName}`);
      console.log(`   - Section: ${subject.section}`);
      console.log(`   - Student Count: ${subject.studentCount || 0}`);
      console.log(`   - Upload URL: /upload-students/${subject._id}`);
      console.log(`   - Created: ${subject.createdAt}`);
    });
    
    // Check if there are any subjects with the same subjectCode but different sections
    const davSubjects = seethaSubjects.filter(s => s.subjectCode === "CS2401");
    if (davSubjects.length > 1) {
      console.log(`\n⚠️  MULTIPLE DAV SECTIONS FOUND:`);
      davSubjects.forEach((subject, index) => {
        console.log(`   ${index + 1}. Section ${subject.section}: ID ${subject._id} (${subject.studentCount || 0} students)`);
      });
    }
    
  } catch (error) {
    console.error("❌ Error checking:", error);
  } finally {
    mongoose.connection.close();
  }
}

checkStaffSubjectIDs();
const mongoose = require("mongoose");
const BaseSubject = require("../models/BaseSubject");
require("dotenv").config();

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping")
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.log("❌ MongoDB Error:", err));

async function updateDAVSubject() {
  try {
    console.log("🔄 Updating DAV subject to have 4 sections...");
    
    // Find the DAV subject
    const davSubject = await BaseSubject.findOne({ subjectCode: "CS2401", subjectName: "DAV" });
    
    if (!davSubject) {
      console.log("❌ DAV subject not found");
      return;
    }
    
    // Update to 4 sections
    const numberOfSections = 4;
    const availableSections = [];
    for (let i = 0; i < numberOfSections; i++) {
      availableSections.push(String.fromCharCode(65 + i)); // A, B, C, D
    }
    
    await BaseSubject.findByIdAndUpdate(davSubject._id, {
      numberOfSections: numberOfSections,
      availableSections: availableSections
    });
    
    console.log(`✅ Updated ${davSubject.subjectCode} - ${davSubject.subjectName}: ${numberOfSections} sections (${availableSections.join(', ')})`);
    
  } catch (error) {
    console.error("❌ Error updating DAV subject:", error);
  } finally {
    mongoose.connection.close();
  }
}

updateDAVSubject();
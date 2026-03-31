const mongoose = require("mongoose");
const BaseSubject = require("../models/BaseSubject");
require("dotenv").config();

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping")
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.log("❌ MongoDB Error:", err));

async function updateExistingSubjects() {
  try {
    console.log("🔄 Updating existing base subjects with sections...");
    
    // Find all base subjects that don't have numberOfSections or availableSections
    const subjectsToUpdate = await BaseSubject.find({
      $or: [
        { numberOfSections: { $exists: false } },
        { availableSections: { $exists: false } },
        { availableSections: { $size: 0 } }
      ]
    });
    
    console.log(`📊 Found ${subjectsToUpdate.length} subjects to update`);
    
    for (const subject of subjectsToUpdate) {
      // Default to 1 section if not specified
      const numberOfSections = subject.numberOfSections || 1;
      
      // Generate available sections (A, B, C, etc.)
      const availableSections = [];
      for (let i = 0; i < numberOfSections; i++) {
        availableSections.push(String.fromCharCode(65 + i)); // A, B, C, D, etc.
      }
      
      // Update the subject
      await BaseSubject.findByIdAndUpdate(subject._id, {
        numberOfSections: numberOfSections,
        availableSections: availableSections
      });
      
      console.log(`✅ Updated ${subject.subjectCode} - ${subject.subjectName}: ${numberOfSections} sections (${availableSections.join(', ')})`);
    }
    
    console.log("🎉 All subjects updated successfully!");
    
  } catch (error) {
    console.error("❌ Error updating subjects:", error);
  } finally {
    mongoose.connection.close();
  }
}

updateExistingSubjects();
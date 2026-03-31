const mongoose = require("mongoose");
require("dotenv").config();

const RegulationQuestionTemplate = require("../models/RegulationQuestionTemplate");

async function checkR2022Templates() {
  try {
    console.log("🔍 Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping");
    console.log("✅ Connected to MongoDB");

    console.log("\n🔍 Checking all templates...");
    const allTemplates = await RegulationQuestionTemplate.find({});
    console.log(`Found ${allTemplates.length} templates total:`);
    
    allTemplates.forEach((template, index) => {
      console.log(`${index + 1}. ${template.regulation} ${template.examType} (ID: ${template._id})`);
      console.log(`   Created: ${template.createdAt}`);
      console.log(`   Updated: ${template.updatedAt}`);
    });

    console.log("\n🔍 Specifically checking R2022 templates...");
    const r2022Templates = await RegulationQuestionTemplate.find({ regulation: "R2022" });
    console.log(`Found ${r2022Templates.length} R2022 templates:`);
    
    r2022Templates.forEach((template, index) => {
      console.log(`${index + 1}. R2022 ${template.examType}`);
      console.log(`   ID: ${template._id}`);
      console.log(`   Parts: ${template.parts?.length || 0}`);
      console.log(`   Created: ${template.createdAt}`);
      console.log(`   Updated: ${template.updatedAt}`);
    });

    // Check for potential duplicates
    console.log("\n🔍 Checking for duplicate regulation+examType combinations...");
    const combinations = {};
    allTemplates.forEach(template => {
      const key = `${template.regulation}_${template.examType}`;
      if (!combinations[key]) {
        combinations[key] = [];
      }
      combinations[key].push(template._id);
    });

    Object.keys(combinations).forEach(key => {
      if (combinations[key].length > 1) {
        console.log(`❌ DUPLICATE FOUND: ${key} has ${combinations[key].length} templates`);
        console.log(`   IDs: ${combinations[key].join(', ')}`);
      }
    });

    // Test creating a new R2022 ENDSEM template to see what error occurs
    console.log("\n🧪 Testing R2022 ENDSEM template creation...");
    try {
      const testTemplate = new RegulationQuestionTemplate({
        regulation: "R2022",
        examType: "ENDSEM",
        parts: [
          {
            label: "Part A",
            questions: [
              { number: 1, maxMark: 2 },
              { number: 2, maxMark: 2 }
            ]
          }
        ]
      });
      
      // Validate without saving
      await testTemplate.validate();
      console.log("✅ Validation passed - template structure is valid");
      
      // Try to save (this might fail due to unique constraint)
      await testTemplate.save();
      console.log("✅ Template saved successfully");
      
      // Clean up - delete the test template
      await RegulationQuestionTemplate.findByIdAndDelete(testTemplate._id);
      console.log("✅ Test template cleaned up");
      
    } catch (error) {
      console.log("❌ Template creation failed:");
      console.log(`   Error: ${error.message}`);
      console.log(`   Code: ${error.code}`);
      if (error.code === 11000) {
        console.log("   This is a duplicate key error - template already exists!");
      }
    }

  } catch (error) {
    console.error("❌ Error:", error);
  } finally {
    await mongoose.disconnect();
    console.log("🔌 Disconnected from MongoDB");
  }
}

checkR2022Templates();
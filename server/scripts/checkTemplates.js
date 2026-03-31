const mongoose = require("mongoose");
require("dotenv").config();

const RegulationQuestionTemplate = require("../models/RegulationQuestionTemplate");

async function checkTemplates() {
  try {
    console.log("🔍 Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping");
    console.log("✅ Connected to MongoDB");

    console.log("\n🔍 Checking all regulation question templates...");
    const templates = await RegulationQuestionTemplate.find({});
    
    console.log(`\n📊 Found ${templates.length} templates:`);
    
    if (templates.length === 0) {
      console.log("❌ No templates found in database!");
    } else {
      templates.forEach((template, index) => {
        console.log(`\n${index + 1}. Template ID: ${template._id}`);
        console.log(`   Regulation: ${template.regulation}`);
        console.log(`   Exam Type: ${template.examType}`);
        console.log(`   Parts: ${template.parts?.length || 0}`);
        console.log(`   Created: ${template.createdAt}`);
        
        if (template.parts && template.parts.length > 0) {
          template.parts.forEach((part, partIndex) => {
            console.log(`     Part ${partIndex + 1}: ${part.label} (${part.questions?.length || 0} questions)`);
            if (part.questions && part.questions.length > 0) {
              const questionNumbers = part.questions.map(q => `Q${q.number}(${q.maxMark})`).join(', ');
              console.log(`       Questions: ${questionNumbers}`);
            }
          });
        }
      });
    }

    console.log("\n🔍 Specifically looking for R2023 CAT template...");
    const r2023Template = await RegulationQuestionTemplate.findOne({
      regulation: "R2023",
      examType: "CAT"
    });
    
    if (r2023Template) {
      console.log("✅ R2023 CAT template found!");
      console.log(`   ID: ${r2023Template._id}`);
      console.log(`   Parts: ${r2023Template.parts?.length || 0}`);
    } else {
      console.log("❌ R2023 CAT template NOT found!");
    }

    console.log("\n🔍 Checking for any R2023 templates...");
    const anyR2023 = await RegulationQuestionTemplate.find({ regulation: "R2023" });
    console.log(`Found ${anyR2023.length} R2023 templates of any type:`);
    anyR2023.forEach(t => {
      console.log(`   - ${t.regulation} ${t.examType} (ID: ${t._id})`);
    });

  } catch (error) {
    console.error("❌ Error:", error);
  } finally {
    await mongoose.disconnect();
    console.log("🔌 Disconnected from MongoDB");
  }
}

checkTemplates();
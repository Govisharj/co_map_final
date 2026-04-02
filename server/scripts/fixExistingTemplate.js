const mongoose = require("mongoose");
require("dotenv").config();

const RegulationQuestionTemplate = require("../models/RegulationQuestionTemplate");

async function fixExistingTemplate() {
  try {
    console.log("🔍 Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping");
    console.log("✅ Connected to MongoDB");

    // Find the R2022 ENDSEM template that has the issue
    console.log("\n🔍 Looking for R2022 ENDSEM template...");
    const template = await RegulationQuestionTemplate.findOne({
      regulation: "R2022",
      examType: "ENDSEM"
    });

    if (!template) {
      console.log("❌ R2022 ENDSEM template not found");
      return;
    }

    console.log("✅ Found template:", template._id);
    console.log("📋 Current parts:", template.parts?.length || 0);

    // Fix the parts by adding questionType based on the questions
    if (template.parts && template.parts.length > 0) {
      let updated = false;
      
      template.parts.forEach((part, index) => {
        console.log(`\n🔧 Processing part ${index + 1}: ${part.label}`);
        console.log(`   Questions: ${part.questions?.length || 0}`);
        
        if (part.questions && part.questions.length > 0) {
          // Check if it has either/or questions
          const hasEitherOr = part.questions.some(q => 
            q.type === 'either_or_a' || q.type === 'either_or_b'
          );
          
          // Check for consecutive pairs pattern
          const isEvenCount = part.questions.length % 2 === 0;
          let hasConsecutivePairs = false;
          
          if (isEvenCount && part.questions.length > 1) {
            const sortedQuestions = [...part.questions].sort((a, b) => a.number - b.number);
            hasConsecutivePairs = true;
            
            for (let i = 0; i < sortedQuestions.length; i += 2) {
              if (i + 1 < sortedQuestions.length) {
                const current = sortedQuestions[i].number;
                const next = sortedQuestions[i + 1].number;
                if (next !== current + 1) {
                  hasConsecutivePairs = false;
                  break;
                }
              }
            }
          }
          
          console.log(`   Either/or detection:`, {
            hasEitherOr,
            isEvenCount,
            hasConsecutivePairs,
            currentQuestionType: part.questionType
          });
          
          // Determine the correct question type
          let correctType = 'direct';
          if (hasEitherOr || hasConsecutivePairs) {
            correctType = 'either_or';
          }
          
          // Update if needed
          if (part.questionType !== correctType) {
            console.log(`   ✅ Updating questionType from "${part.questionType || 'undefined'}" to "${correctType}"`);
            part.questionType = correctType;
            updated = true;
          } else {
            console.log(`   ✅ QuestionType already correct: "${correctType}"`);
          }
          
          // Also ensure individual questions have correct types
          if (correctType === 'either_or') {
            part.questions.forEach((q, qIndex) => {
              const shouldBeA = qIndex % 2 === 0;
              const correctQuestionType = shouldBeA ? 'either_or_a' : 'either_or_b';
              
              if (q.type !== correctQuestionType) {
                console.log(`     🔧 Updating question ${q.number} type from "${q.type || 'undefined'}" to "${correctQuestionType}"`);
                q.type = correctQuestionType;
                updated = true;
              }
            });
          } else {
            part.questions.forEach((q) => {
              if (q.type !== 'direct') {
                console.log(`     🔧 Updating question ${q.number} type from "${q.type || 'undefined'}" to "direct"`);
                q.type = 'direct';
                updated = true;
              }
            });
          }
        }
      });
      
      if (updated) {
        console.log("\n💾 Saving updated template...");
        template.updatedAt = new Date();
        await template.save();
        console.log("✅ Template updated successfully!");
      } else {
        console.log("\n✅ Template is already correct, no updates needed");
      }
    }

    // Display the final result
    console.log("\n📋 Final template structure:");
    template.parts?.forEach((part, index) => {
      console.log(`${index + 1}. ${part.label} (${part.questionType || 'no type'})`);
      console.log(`   Questions: ${part.questions?.length || 0}`);
      if (part.questions && part.questions.length > 0) {
        const questionSummary = part.questions.map(q => `Q${q.number}(${q.type || 'no type'})`).join(', ');
        console.log(`   Details: ${questionSummary}`);
      }
    });

  } catch (error) {
    console.error("❌ Error:", error);
  } finally {
    await mongoose.disconnect();
    console.log("🔌 Disconnected from MongoDB");
  }
}

fixExistingTemplate();
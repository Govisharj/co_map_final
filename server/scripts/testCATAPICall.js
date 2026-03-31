const mongoose = require("mongoose");
require("dotenv").config();

const RegulationQuestionTemplate = require("../models/RegulationQuestionTemplate");
const StaffSubject = require("../models/StaffSubject");
const { flattenQuestionNumbers } = require("../utils/regulationQuestionTemplate");

async function testCATAPICall() {
  try {
    console.log("🔍 Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping");
    console.log("✅ Connected to MongoDB");

    // Get all staff subjects to test each one
    console.log("\n🔍 Testing CAT template lookup for ALL staff subjects...");
    const staffSubjects = await StaffSubject.find({});
    console.log(`Found ${staffSubjects.length} staff subjects to test`);

    let successCount = 0;
    let failureCount = 0;
    const failures = [];

    for (let i = 0; i < staffSubjects.length; i++) {
      const subject = staffSubjects[i];
      console.log(`\n${i + 1}/${staffSubjects.length} Testing: ${subject.subjectCode} - ${subject.subjectName} (${subject.regulation})`);
      
      try {
        // This is the exact same lookup that catRoutes.js does
        const template = await RegulationQuestionTemplate.findOne({
          regulation: subject.regulation,
          examType: "CAT"
        });
        
        if (!template) {
          console.log(`❌ No template found for regulation: ${subject.regulation}`);
          failureCount++;
          failures.push({
            subjectId: subject._id,
            subjectCode: subject.subjectCode,
            regulation: subject.regulation,
            error: "No template found"
          });
          continue;
        }
        
        const expected = flattenQuestionNumbers(template);
        if (!expected.length) {
          console.log(`❌ Template found but no questions after flattening`);
          failureCount++;
          failures.push({
            subjectId: subject._id,
            subjectCode: subject.subjectCode,
            regulation: subject.regulation,
            error: "No questions after flattening"
          });
          continue;
        }
        
        console.log(`✅ Success - Found ${expected.length} questions: [${expected.join(', ')}]`);
        successCount++;
        
      } catch (error) {
        console.log(`❌ Error processing subject: ${error.message}`);
        failureCount++;
        failures.push({
          subjectId: subject._id,
          subjectCode: subject.subjectCode,
          regulation: subject.regulation,
          error: error.message
        });
      }
    }

    console.log(`\n📊 SUMMARY:`);
    console.log(`✅ Successful: ${successCount}`);
    console.log(`❌ Failed: ${failureCount}`);
    
    if (failures.length > 0) {
      console.log(`\n❌ FAILURES:`);
      failures.forEach((failure, index) => {
        console.log(`${index + 1}. Subject: ${failure.subjectCode} (${failure.regulation})`);
        console.log(`   ID: ${failure.subjectId}`);
        console.log(`   Error: ${failure.error}`);
      });
      
      // Check what regulations we have templates for
      console.log(`\n🔍 Available templates by regulation:`);
      const allTemplates = await RegulationQuestionTemplate.find({});
      const templatesByRegulation = {};
      allTemplates.forEach(t => {
        if (!templatesByRegulation[t.regulation]) {
          templatesByRegulation[t.regulation] = [];
        }
        templatesByRegulation[t.regulation].push(t.examType);
      });
      
      Object.keys(templatesByRegulation).forEach(reg => {
        console.log(`   ${reg}: ${templatesByRegulation[reg].join(', ')}`);
      });
    }

  } catch (error) {
    console.error("❌ Error:", error);
  } finally {
    await mongoose.disconnect();
    console.log("🔌 Disconnected from MongoDB");
  }
}

testCATAPICall();
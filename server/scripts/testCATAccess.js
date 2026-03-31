const mongoose = require("mongoose");
require("dotenv").config();

const RegulationQuestionTemplate = require("../models/RegulationQuestionTemplate");
const StaffSubject = require("../models/StaffSubject");
const { flattenQuestionNumbers } = require("../utils/regulationQuestionTemplate");

async function testCATAccess() {
  try {
    console.log("🔍 Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/curriculum_mapping");
    console.log("✅ Connected to MongoDB");

    // First, let's see what staff subjects exist
    console.log("\n🔍 Checking staff subjects...");
    const staffSubjects = await StaffSubject.find({}).limit(5);
    console.log(`Found ${staffSubjects.length} staff subjects (showing first 5):`);
    
    staffSubjects.forEach((subject, index) => {
      console.log(`${index + 1}. ID: ${subject._id}`);
      console.log(`   Subject: ${subject.subjectCode} - ${subject.subjectName}`);
      console.log(`   Regulation: ${subject.regulation}`);
      console.log(`   Section: ${subject.section}`);
      console.log(`   Academic Year: ${subject.academicYear}`);
    });

    if (staffSubjects.length > 0) {
      const testSubject = staffSubjects[0];
      console.log(`\n🧪 Testing CAT template lookup for subject: ${testSubject.subjectCode}`);
      console.log(`   Regulation: ${testSubject.regulation}`);
      
      // This is the exact same lookup that catRoutes.js does
      console.log(`\n🔍 Looking for CAT template with regulation: ${testSubject.regulation}`);
      
      const template = await RegulationQuestionTemplate.findOne({
        regulation: testSubject.regulation,
        examType: "CAT"
      });
      
      console.log(`📋 Template search result:`, template ? 'Found' : 'Not found');
      
      if (template) {
        console.log(`✅ Template found!`);
        console.log(`   ID: ${template._id}`);
        console.log(`   Regulation: ${template.regulation}`);
        console.log(`   Exam Type: ${template.examType}`);
        console.log(`   Parts: ${template.parts?.length || 0}`);
        
        // Test the flattenQuestionNumbers function
        const expected = flattenQuestionNumbers(template);
        console.log(`   Flattened questions: [${expected.join(', ')}]`);
        console.log(`   Question count: ${expected.length}`);
        
        if (!expected.length) {
          console.log("❌ No questions found after flattening!");
        } else {
          console.log("✅ Questions flattened successfully");
        }
      } else {
        console.log(`❌ Template NOT found!`);
        
        // Let's see what templates exist for debugging
        const allTemplates = await RegulationQuestionTemplate.find({});
        console.log(`📋 Available templates:`, allTemplates.map(t => ({ 
          regulation: t.regulation, 
          examType: t.examType,
          id: t._id 
        })));
        
        // Check if there's a case sensitivity issue
        console.log(`\n🔍 Checking for case-insensitive match...`);
        const caseInsensitiveTemplate = await RegulationQuestionTemplate.findOne({
          regulation: { $regex: new RegExp(`^${testSubject.regulation}$`, 'i') },
          examType: "CAT"
        });
        
        if (caseInsensitiveTemplate) {
          console.log(`✅ Found template with case-insensitive search!`);
          console.log(`   Template regulation: "${caseInsensitiveTemplate.regulation}"`);
          console.log(`   Subject regulation: "${testSubject.regulation}"`);
        } else {
          console.log(`❌ No case-insensitive match either`);
        }
      }
    }

  } catch (error) {
    console.error("❌ Error:", error);
  } finally {
    await mongoose.disconnect();
    console.log("🔌 Disconnected from MongoDB");
  }
}

testCATAccess();
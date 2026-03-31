const express = require("express");
const router = express.Router();
const CATCOMapping = require("../models/CATCOMapping");
const StaffSubject = require("../models/StaffSubject");
const RegulationQuestionTemplate = require("../models/RegulationQuestionTemplate");
const {
  flattenQuestionNumbers,
  normalizeCOMappingForSave
} = require("../utils/regulationQuestionTemplate");
const { verifyToken } = require("../middleware/auth");

console.log("🚀 CAT Routes loaded successfully!");

// Create or update CO mapping for CAT
router.post("/cat-co-mapping/:subjectId", verifyToken, async (req, res) => {
  console.log("💾 CAT CO Mapping Save Request Received!");
  try {
    const { subjectId } = req.params;
    const { mapping, coCount, catNumber } = req.body;

    console.log(`📝 Save Details:`);
    console.log(`   Subject ID: ${subjectId}`);
    console.log(`   CAT Number: ${catNumber}`);
    console.log(`   CO Count: ${coCount}`);
    console.log(`   Mapping Keys: ${Object.keys(mapping || {}).join(', ')}`);
    console.log(`   User: ${req.user.email}`);

    // Fetch staff subject
    const staffSubject = await StaffSubject.findById(subjectId);
    if (!staffSubject) {
      console.log(`❌ Staff subject not found: ${subjectId}`);
      return res.status(404).json({ message: "Staff subject not found" });
    }

    console.log(`✅ Staff subject found: ${staffSubject.subjectCode} - ${staffSubject.subjectName}`);

    // Validate CAT number
    if (!catNumber || ![1, 2].includes(catNumber)) {
      console.log(`❌ Invalid CAT number: ${catNumber}`);
      return res.status(400).json({ message: "CAT number must be 1 or 2" });
    }

    // Validate CO count
    if (!coCount || coCount < 1 || coCount > 6) {
      console.log(`❌ Invalid CO count: ${coCount}`);
      return res.status(400).json({ message: "CO count must be between 1 and 6" });
    }

    // Validate mapping (all questions from regulation CAT template)
    if (!mapping || typeof mapping !== 'object') {
      console.log(`❌ Invalid mapping format`);
      return res.status(400).json({ message: "Invalid mapping format" });
    }

    console.log(`🔍 Looking for CAT template with regulation: ${staffSubject.regulation}`);
    
    const template = await RegulationQuestionTemplate.findOne({
      regulation: staffSubject.regulation,
      examType: "CAT"
    });
    
    console.log(`📋 Template search result:`, template ? 'Found' : 'Not found');
    if (!template) {
      // Let's see what templates exist
      const allTemplates = await RegulationQuestionTemplate.find({});
      console.log(`📋 Available templates:`, allTemplates.map(t => ({ regulation: t.regulation, examType: t.examType })));
    }
    
    const expected = flattenQuestionNumbers(template);
    if (!expected.length) {
      return res.status(400).json({
        message:
          "No CAT/SAT shared question template for this regulation. Ask your HOD to define it under Question Templates (CAT / SAT)."
      });
    }

    const normalized = normalizeCOMappingForSave(mapping, expected);
    if (!normalized.ok) {
      return res.status(400).json({ message: normalized.message });
    }

    console.log(`✅ All validations passed`);

    // Create or update CO mapping (only template question keys — no stale Q1–Q11)
    const coMapping = await CATCOMapping.findOneAndUpdate(
      {
        subjectId,
        catNumber,
        regulation: staffSubject.regulation,
        academicYear: staffSubject.academicYear,
        section: staffSubject.section
      },
      {
        subjectId,
        catNumber,
        regulation: staffSubject.regulation,
        department: staffSubject.department,
        academicYear: staffSubject.academicYear,
        yearLevel: staffSubject.yearLevel,
        section: staffSubject.section,
        coCount,
        mapping: normalized.mapping,
        createdBy: req.user.id,
        updatedAt: new Date()
      },
      { upsert: true, new: true }
    );

    console.log(`✅ CAT CO mapping saved successfully!`);
    console.log(`   Mapping ID: ${coMapping._id}`);
    console.log(`   Created/Updated: ${coMapping.createdAt ? 'Updated' : 'Created'}`);

    res.json({
      message: `CAT ${catNumber} CO mapping saved successfully`,
      mapping: coMapping
    });

  } catch (error) {
    console.error("❌ Error saving CAT CO mapping:", error);
    console.error("❌ Error details:", error.stack);
    res.status(500).json({ message: "Error saving CO mapping", error: error.message });
  }
});

// Test route to check if CAT routes are working
router.get("/cat-test", (req, res) => {
  console.log("🧪 CAT test route hit!");
  res.json({ message: "CAT routes are working!", timestamp: new Date().toISOString() });
});

// Get CO mapping for CAT
router.get("/cat-co-mapping/:subjectId", verifyToken, async (req, res) => {
  console.log("🎯 CAT CO Mapping GET route hit!");
  try {
    const { subjectId } = req.params;
    const { catNumber } = req.query;
    
    console.log(`🔍 CAT CO Mapping Request (NO AUTH):`);
    console.log(`   SubjectId: ${subjectId}`);
    console.log(`   CAT Number: ${catNumber}`);
    console.log(`   Query params:`, req.query);

    const staffSubject = await StaffSubject.findById(subjectId);
    console.log(`   StaffSubject found: ${staffSubject ? 'YES' : 'NO'}`);
    
    if (!staffSubject) {
      console.log(`❌ StaffSubject not found for ID: ${subjectId}`);
      return res.status(404).json({ message: "Staff subject not found" });
    }

    console.log(`   Subject: ${staffSubject.subjectCode} - ${staffSubject.subjectName} (Section ${staffSubject.section})`);

    const coMapping = await CATCOMapping.findOne({
      subjectId,
      catNumber: parseInt(catNumber) || 1,
      regulation: staffSubject.regulation,
      academicYear: staffSubject.academicYear,
      section: staffSubject.section
    });

    console.log(`   CAT ${catNumber} CO Mapping found: ${coMapping ? 'YES' : 'NO'}`);

    if (!coMapping) {
      console.log(`   Returning: exists=false`);
      return res.json({
        exists: false,
        regulation: staffSubject.regulation
      });
    }

    console.log(`   Returning: exists=true with mapping`);
    res.json({
      exists: true,
      mapping: coMapping
    });

  } catch (error) {
    console.error("❌ Error fetching CAT CO mapping:", error);
    res.status(500).json({ message: "Error fetching CO mapping" });
  }
});

module.exports = router;
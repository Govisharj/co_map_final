const express = require("express");
const router = express.Router();
const multer = require("multer");
const XLSX = require("xlsx");
const RegulationQuestionTemplate = require("../models/RegulationQuestionTemplate");
const { verifyToken } = require("../middleware/auth");

const upload = multer({ storage: multer.memoryStorage() });

// Test route
router.get("/regulation-question-templates/test", (req, res) => {
  console.log("🧪 NEW Test route hit!");
  res.json({ message: "NEW RegulationQuestionTemplate router is working!" });
});

// Simple test POST route
router.post("/regulation-question-templates/test-post", (req, res) => {
  console.log("🧪 NEW Test POST route hit!");
  res.json({ message: "POST route is working!" });
});

// Simple test POST route at root level
router.post("/upload-test", (req, res) => {
  console.log("🧪 Simple upload test route hit!");
  res.json({ message: "Simple upload test working!" });
});

// Upload template from file
router.post("/regulation-question-templates/upload", verifyToken, upload.single("file"), async (req, res) => {
  console.log("🔥 NEW Upload route hit!");
  
  try {
    const { regulation, examType } = req.body;
    
    console.log("📊 Upload data:", { regulation, examType, hasFile: !!req.file });
    
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    if (!regulation || !examType) {
      return res.status(400).json({ message: "Regulation and exam type are required" });
    }

    // Parse Excel file with more robust handling
    const workbook = XLSX.read(req.file.buffer);
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    
    // Try different parsing methods
    let data;
    try {
      // First try normal parsing
      data = XLSX.utils.sheet_to_json(sheet);
      console.log("📊 Normal parsing successful");
    } catch (err) {
      console.log("⚠️ Normal parsing failed, trying alternative method");
      // Try parsing with header row specified
      data = XLSX.utils.sheet_to_json(sheet, { header: 1 });
      console.log("📊 Alternative parsing successful");
    }

    console.log("📊 Parsed Excel data:", JSON.stringify(data, null, 2));
    console.log("📊 Data length:", data.length);
    
    if (data.length === 0) {
      return res.status(400).json({ message: "File is empty or invalid format" });
    }

    // If data is array of arrays (header: 1 format), convert to objects
    if (Array.isArray(data[0])) {
      console.log("📊 Converting array format to object format");
      const headers = data[0];
      console.log("📊 Headers found:", headers);
      
      const objectData = [];
      for (let i = 1; i < data.length; i++) {
        const row = {};
        for (let j = 0; j < headers.length; j++) {
          if (headers[j] && data[i][j] !== undefined) {
            row[headers[j]] = data[i][j];
          }
        }
        if (Object.keys(row).length > 0) {
          objectData.push(row);
        }
      }
      data = objectData;
      console.log("📊 Converted data:", JSON.stringify(data, null, 2));
    }

    console.log("📊 First row keys:", Object.keys(data[0] || {}));
    console.log("📊 First row values:", Object.values(data[0] || {}));

    // Process parts data with very flexible column matching
    const parts = [];
    let currentQuestionNumber = 1;
    
    for (const row of data) {
      console.log("🔍 Processing row:", row);
      
      // Find part name - look for any column that might contain part info
      const partName = row.Part || row.part || row.PART || 
                      row['Part A'] || row['Part B'] || row['Part C'] ||
                      Object.values(row).find(val => typeof val === 'string' && val.includes('Part')) ||
                      'Part A';
      
      // Find number of questions - look for numeric values in likely columns
      let numQuestions = 0;
      const possibleQuestionKeys = Object.keys(row).filter(key => 
        key.toLowerCase().includes('question') || 
        key.toLowerCase().includes('number') ||
        key.toLowerCase().includes('count') ||
        key.toLowerCase().includes('qty')
      );
      
      for (const key of possibleQuestionKeys) {
        const val = parseInt(row[key]);
        if (!isNaN(val) && val > 0) {
          numQuestions = val;
          break;
        }
      }
      
      // If no specific question column found, look for any numeric value that could be question count
      if (!numQuestions) {
        const numericValues = Object.values(row).filter(val => {
          const num = parseInt(val);
          return !isNaN(num) && num > 0 && num <= 20; // reasonable range for question count
        });
        if (numericValues.length >= 2) {
          numQuestions = parseInt(numericValues[0]); // First numeric value might be question count
        }
      }
      
      // Find max marks - look for numeric values in likely columns
      let maxMarks = 0;
      const possibleMarkKeys = Object.keys(row).filter(key => 
        key.toLowerCase().includes('mark') || 
        key.toLowerCase().includes('point') ||
        key.toLowerCase().includes('score')
      );
      
      for (const key of possibleMarkKeys) {
        const val = parseInt(row[key]);
        if (!isNaN(val) && val > 0) {
          maxMarks = val;
          break;
        }
      }
      
      // If no specific marks column found, look for second numeric value
      if (!maxMarks) {
        const numericValues = Object.values(row).filter(val => {
          const num = parseInt(val);
          return !isNaN(num) && num > 0;
        });
        if (numericValues.length >= 2) {
          maxMarks = parseInt(numericValues[1]); // Second numeric value might be marks
        }
      }
      
      // Find question type
      const questionType = Object.values(row).find(val => 
        typeof val === 'string' && 
        (val.toLowerCase().includes('direct') || 
         val.toLowerCase().includes('either') || 
         val.toLowerCase().includes('or'))
      ) || 'direct';

      console.log(`📝 Extracted values:`, {
        partName,
        numQuestions,
        maxMarks,
        questionType: questionType.toLowerCase().trim(),
        originalRow: row
      });

      if (!numQuestions || numQuestions < 1 || !maxMarks || maxMarks < 1) {
        console.log("⚠️ Skipping invalid row - missing numQuestions or maxMarks");
        continue;
      }

      console.log(`✅ Valid row: ${partName}: ${numQuestions} questions, ${maxMarks} marks each, type: ${questionType}`);

      // Generate individual questions for this part
      const questions = [];
      const cleanType = questionType.toLowerCase().trim();
      
      for (let i = 0; i < numQuestions; i++) {
        if (cleanType.includes('either') || cleanType.includes('or')) {
          // Create two questions for either/or (Q1/Q2, Q3/Q4, etc.)
          questions.push({
            number: currentQuestionNumber,
            maxMark: maxMarks,
            type: 'either_or_a'
          });
          questions.push({
            number: currentQuestionNumber + 1,
            maxMark: maxMarks,
            type: 'either_or_b'
          });
          currentQuestionNumber += 2;
        } else {
          // Create single direct question
          questions.push({
            number: currentQuestionNumber,
            maxMark: maxMarks,
            type: 'direct'
          });
          currentQuestionNumber += 1;
        }
      }

      parts.push({
        label: partName,
        questionType: cleanType.includes('either') || cleanType.includes('or') ? 'either_or' : 'direct',
        questions: questions
      });
    }

    if (parts.length === 0) {
      return res.status(400).json({ message: "No valid questions found in file" });
    }

    // Create template
    const template = await RegulationQuestionTemplate.create({
      regulation,
      examType,
      parts
    });

    res.status(201).json({
      message: "Template uploaded successfully",
      template,
      partsCount: parts.length,
      questionsCount: parts.reduce((sum, part) => sum + part.questions.length, 0)
    });

  } catch (error) {
    console.error("Upload error:", error);
    res.status(500).json({ message: error.message || "Upload failed" });
  }
});

// Get all templates
router.get("/regulation-question-templates", verifyToken, async (req, res) => {
  try {
    const templates = await RegulationQuestionTemplate.find();
    res.json(templates);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get template by regulation and exam type
router.get("/regulation-question-templates/:regulation/:examType", verifyToken, async (req, res) => {
  try {
    const { regulation, examType } = req.params;
    console.log(`🔍 Looking for template: ${regulation} ${examType}`);
    
    const template = await RegulationQuestionTemplate.findOne({
      regulation,
      examType
    });
    
    if (!template) {
      console.log(`❌ Template not found: ${regulation} ${examType}`);
      return res.status(404).json({ 
        message: `No ${examType} template found for regulation ${regulation}` 
      });
    }
    
    console.log(`✅ Template found: ${template._id}`);
    res.json(template);
  } catch (error) {
    console.error(`❌ Error fetching template:`, error);
    res.status(500).json({ message: error.message });
  }
});

// Create a new template
router.post("/regulation-question-templates", verifyToken, async (req, res) => {
  try {
    const { regulation, examType, parts } = req.body;
    
    if (!parts) {
      return res.status(400).json({ message: "Parts are required" });
    }

    const template = await RegulationQuestionTemplate.create({
      regulation,
      examType,
      parts
    });

    res.status(201).json(template);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update template by _id
router.put("/regulation-question-templates/:id", verifyToken, async (req, res) => {
  try {
    console.log("🔄 Updating template:", req.params.id);
    console.log("🔄 Update data:", req.body);
    
    const { regulation, examType, parts } = req.body;
    
    if (!parts) {
      return res.status(400).json({ message: "Parts are required" });
    }

    const template = await RegulationQuestionTemplate.findByIdAndUpdate(
      req.params.id,
      {
        regulation,
        examType,
        parts,
        updatedAt: new Date()
      },
      { new: true, runValidators: true }
    );

    if (!template) {
      return res.status(404).json({ message: "Template not found" });
    }

    console.log("✅ Template updated successfully");
    res.json(template);
  } catch (error) {
    console.error("❌ Update error:", error);
    res.status(500).json({ message: error.message });
  }
});

// Delete template by _id
router.delete("/regulation-question-templates/:id", verifyToken, async (req, res) => {
  try {
    const result = await RegulationQuestionTemplate.findByIdAndDelete(req.params.id);
    if (!result) return res.status(404).json({ message: "Template not found" });
    res.json({ deleted: true });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
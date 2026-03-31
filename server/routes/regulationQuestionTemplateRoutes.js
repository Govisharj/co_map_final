const express = require("express");
const router = express.Router();
const multer = require("multer");
const XLSX = require("xlsx");
const RegulationQuestionTemplate = require("../models/RegulationQuestionTemplate");
const { verifyToken } = require("../middleware/auth");

const upload = multer({ storage: multer.memoryStorage() });

// Simple test route
router.get("/test-simple", (req, res) => {
  console.log("🧪 Simple test route hit!");
  res.json({ message: "Simple test working!" });
});

// Test route to verify router is working
router.get("/regulation-question-templates/test", (req, res) => {
  console.log("🧪 Test route hit!");
  res.json({ message: "RegulationQuestionTemplate router is working!" });
});

function coercePartsFromBody(body) {
  const { parts, questions } = body;
  if (parts && parts.length) return parts;
  if (questions && questions.length) {
    return [
      {
        label: "General",
        questions: questions.map((q) => ({
          number: Number(q.number),
          maxMark: Number(q.maxMark)
        }))
      }
    ];
  }
  return null;
}

// Upload template from file
router.post("/regulation-question-templates/upload", (req, res, next) => {
  console.log("🔥 Upload route hit! Method:", req.method, "Path:", req.path);
  next();
}, verifyToken, upload.single("file"), async (req, res) => {
  try {
    const { regulation, examType } = req.body;
    
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    if (!regulation || !examType) {
      return res.status(400).json({ message: "Regulation and exam type are required" });
    }

    // Parse Excel file
    const workbook = XLSX.read(req.file.buffer);
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = XLSX.utils.sheet_to_json(sheet);

    if (data.length === 0) {
      return res.status(400).json({ message: "File is empty or invalid format" });
    }

    // Group questions by part
    const partsMap = {};
    
    for (const row of data) {
      const partName = row.Part || row.part || 'Part A';
      const questionNumber = parseInt(row['Question Number'] || row.questionNumber || row.number);
      const maxMarks = parseInt(row['Max Marks'] || row.maxMarks || row.marks);
      const questionType = row.Type || row.type || 'direct';

      if (!questionNumber || !maxMarks) {
        continue; // Skip invalid rows
      }

      if (!partsMap[partName]) {
        partsMap[partName] = [];
      }

      partsMap[partName].push({
        number: questionNumber,
        maxMark: maxMarks,
        type: questionType
      });
    }

    // Convert to parts array
    const parts = Object.entries(partsMap).map(([label, questions]) => ({
      label,
      questions: questions.sort((a, b) => a.number - b.number)
    }));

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

// Create a new template
router.post("/regulation-question-templates", verifyToken, async (req, res) => {
  try {
    const { regulation, examType } = req.body;
    const parts = coercePartsFromBody(req.body);
    if (!parts) {
      return res.status(400).json({ message: "Provide `parts` or legacy `questions`" });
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

// Get all templates
router.get("/regulation-question-templates", verifyToken, async (req, res) => {
  try {
    const templates = await RegulationQuestionTemplate.find();
    res.json(templates);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get template by regulation + exam type (ENDSEM or CAT)
router.get(
  "/regulation-question-templates/:regulation/:examType",
  verifyToken,
  async (req, res) => {
    try {
      const template = await RegulationQuestionTemplate.findOne({
        regulation: req.params.regulation,
        examType: req.params.examType
      });
      if (!template) return res.status(404).json({ message: "Template not found" });
      res.json(template);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
);

// Update template by _id
router.put("/regulation-question-templates/:id", verifyToken, async (req, res) => {
  try {
    const { examType } = req.body;
    const parts = coercePartsFromBody(req.body);
    const update = { updatedAt: Date.now() };
    if (examType !== undefined) update.examType = examType;
    if (parts) update.parts = parts;

    const template = await RegulationQuestionTemplate.findByIdAndUpdate(
      req.params.id,
      { $set: update },
      { new: true, runValidators: true }
    );
    if (!template) return res.status(404).json({ message: "Template not found" });
    res.json(template);
  } catch (error) {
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

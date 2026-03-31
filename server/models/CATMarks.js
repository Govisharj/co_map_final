const mongoose = require("mongoose");

const catMarksSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Student",
    required: true
  },
  
  subjectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "StaffSubject",
    required: true
  },
  
  // CAT number (1 or 2)
  catNumber: {
    type: Number,
    required: true,
    enum: [1, 2]
  },
  
  // Context
  regulation: { type: String, required: true },
  department: { type: String, required: true },
  academicYear: { type: String, required: true },
  yearLevel: { type: Number, required: true },
  section: { type: String, required: true },
  
  // Question marks (11 questions for CAT)
  // Part A: Q1-Q4 (2 marks each)
  // Part B: Q5-Q7 (6 marks each)  
  // Part C: Q8-Q11 (12 marks each)
  q1: { type: Number, default: 0 },
  q2: { type: Number, default: 0 },
  q3: { type: Number, default: 0 },
  q4: { type: Number, default: 0 },
  q5: { type: Number, default: 0 },
  q6: { type: Number, default: 0 },
  q7: { type: Number, default: 0 },
  q8: { type: Number, default: 0 },
  q9: { type: Number, default: 0 },
  q10: { type: Number, default: 0 },
  q11: { type: Number, default: 0 },
  
  // Total marks (74 max, -1 for absent)
  total: { type: Number, required: true },
  
  // Metadata
  teacherName: { type: String, required: true },
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "Teacher" },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Compound index to prevent duplicate marks for same student, subject, and CAT
catMarksSchema.index({ 
  studentId: 1, 
  subjectId: 1, 
  catNumber: 1 
}, { unique: true });

module.exports = mongoose.model("CATMarks", catMarksSchema);
const mongoose = require("mongoose");

const satMarksSchema = new mongoose.Schema({
  subjectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Subject",
    required: true
  },
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Student",
    required: true
  },
  regNo: { type: String, required: true },
  name: { type: String, required: true },
  
  // Context
  regulation: { type: String, required: true },
  department: { type: String, required: true },
  academicYear: { type: String, required: true },
  yearLevel: { type: Number, required: true },
  section: { type: String, required: true },
  teacherName: { type: String },
  
  // SAT Marks - 15 columns format (A1-A4, B5-B7, C8A-C11B)
  // Part A (2 marks each)
  a1: { type: Number, default: -1 },
  a2: { type: Number, default: -1 },
  a3: { type: Number, default: -1 },
  a4: { type: Number, default: -1 },
  
  // Part B (6 marks each)
  b5: { type: Number, default: -1 },
  b6: { type: Number, default: -1 },
  b7: { type: Number, default: -1 },
  
  // Part C (12 marks each - Either/Or)
  c8a: { type: Number, default: -1 },
  c8b: { type: Number, default: -1 },
  c9a: { type: Number, default: -1 },
  c9b: { type: Number, default: -1 },
  c10a: { type: Number, default: -1 },
  c10b: { type: Number, default: -1 },
  c11a: { type: Number, default: -1 },
  c11b: { type: Number, default: -1 },
  
  // Total marks
  total: { type: Number, required: true },
  
  // Attendance (0 = absent, 1 = present)
  attendance: { type: Number, enum: [0, 1], default: 1 },
  
  // Metadata
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "Teacher" },
  uploadedAt: { type: Date, default: Date.now }
});

// Compound index to prevent duplicates
satMarksSchema.index({ 
  subjectId: 1, 
  studentId: 1 
}, { unique: true });

module.exports = mongoose.model("SATMarks", satMarksSchema);

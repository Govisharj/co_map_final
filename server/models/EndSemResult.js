const mongoose = require("mongoose");

const endSemResultSchema = new mongoose.Schema({
  subjectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "StaffSubject",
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
  semester: { type: Number, required: true },
  section: { type: String, required: true },
  
  // Part A: Q1-Q5 (2 marks each)
  partA: [{ type: Number }], // Array of 5 marks
  
  // Part B: Q6-Q10 (6 marks each)
  partB: [{ type: Number }], // Array of 5 marks
  
  // Part C: Q11-Q20 (12 marks each, either/or questions)
  partC: [{
    q: Number,
    a: Number,
    b: Number
  }], // Array of 10 marks
  
  // Total marks
  total: { type: Number, required: true },
  
  // Attendance (0 = absent, 1 = present)
  // If all questions = -1 and total = -30, student is absent
  attendance: { type: Number, enum: [0, 1], default: 1 },
  
  // Metadata
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "Teacher" },
  uploadedAt: { type: Date, default: Date.now }
});

// Compound index to prevent duplicates
endSemResultSchema.index({ 
  subjectId: 1, 
  studentId: 1 
}, { unique: true });

module.exports = mongoose.model("EndSemResult", endSemResultSchema);

const mongoose = require("mongoose");

const assignmentResultSchema = new mongoose.Schema({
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
  
  // Assignment number (1 or 2)
  assignmentNumber: {
    type: Number,
    enum: [1, 2],
    required: true
  },
  
  // Marks obtained (out of 100)
  marks: { type: Number, required: true, min: 0, max: 100 },
  
  // Context
  regulation: { type: String, required: true },
  department: { type: String, required: true },
  academicYear: { type: String, required: true },
  yearLevel: { type: Number, required: true },
  semester: { type: Number, required: true },
  section: { type: String, required: true },
  
  // Metadata
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "Teacher" },
  uploadedAt: { type: Date, default: Date.now }
});

// Compound index to prevent duplicates
assignmentResultSchema.index({ 
  subjectId: 1, 
  studentId: 1,
  assignmentNumber: 1
}, { unique: true });

module.exports = mongoose.model("AssignmentResult", assignmentResultSchema);

const mongoose = require("mongoose");

const internalAbsenteeSchema = new mongoose.Schema({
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
  
  // Which exam they were absent in
  examType: {
    type: String,
    enum: ["CAT1", "CAT2", "BOTH"],
    required: true
  },
  
  // Context
  regulation: { type: String, required: true },
  department: { type: String, required: true },
  academicYear: { type: String, required: true },
  yearLevel: { type: Number, required: true },
  section: { type: String, required: true },
  
  // Metadata
  markedBy: { type: mongoose.Schema.Types.ObjectId, ref: "Teacher" },
  markedAt: { type: Date, default: Date.now }
});

// Compound index to prevent duplicates
internalAbsenteeSchema.index({ 
  subjectId: 1, 
  studentId: 1, 
  examType: 1 
}, { unique: true });

module.exports = mongoose.model("InternalAbsentee", internalAbsenteeSchema);

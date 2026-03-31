const mongoose = require("mongoose");

const coMappingSchema = new mongoose.Schema({
  subjectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "StaffSubject",
    required: true
  },
  
  // Exam type
  examType: {
    type: String,
    enum: ["SAT", "EndSem"],
    required: true
  },
  
  // Context
  regulation: { type: String, required: true },
  department: { type: String, required: true },
  academicYear: { type: String, required: true },
  yearLevel: { type: Number, required: true },
  section: { type: String, required: true },
  
  // Question count based on regulation
  questionCount: { type: Number, required: true },
  
  // CO count
  coCount: { type: Number, required: true },
  
  // Mapping: { questionNumber: coNumber }
  // Example: { "1": 1, "2": 2, "3": 3, "4": 3, "5": 4 }
  mapping: {
    type: Map,
    of: Number,
    required: true
  },
  
  // Metadata
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "Teacher" },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Compound index to prevent duplicate mappings
coMappingSchema.index({ 
  subjectId: 1, 
  examType: 1,
  regulation: 1,
  academicYear: 1,
  section: 1
}, { unique: true });

module.exports = mongoose.model("COMapping", coMappingSchema);

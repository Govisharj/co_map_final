const mongoose = require("mongoose");

const endSemCOMappingSchema = new mongoose.Schema({
  subjectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "StaffSubject",
    required: true
  },
  
  // Context
  regulation: { type: String, required: true },
  department: { type: String, required: true },
  academicYear: { type: String, required: true },
  yearLevel: { type: Number, required: true },
  section: { type: String, required: true },
  
  // Number of COs
  coCount: { type: Number, required: true, min: 1, max: 6 },
  
  // Mapping for all 20 questions
  // Example: { "1": 1, "2": 2, ..., "20": 5 }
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
endSemCOMappingSchema.index({ 
  subjectId: 1,
  regulation: 1,
  academicYear: 1,
  section: 1
}, { unique: true });

module.exports = mongoose.model("EndSemCOMapping", endSemCOMappingSchema);

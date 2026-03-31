const mongoose = require("mongoose");

const catCOMappingSchema = new mongoose.Schema({
  subjectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "StaffSubject",
    required: true
  },
  
  // CAT number (1 or 2)
  catNumber: { type: Number, required: true, enum: [1, 2] },
  
  // Context
  regulation: { type: String, required: true },
  department: { type: String, required: true },
  academicYear: { type: String, required: true },
  yearLevel: { type: Number, required: true },
  section: { type: String, required: true },
  
  // Number of COs
  coCount: { type: Number, required: true, min: 1, max: 6 },
  
  // Keys = question numbers from regulation CAT template (dynamic count / parts)
  // Example: { "1": 1, "2": 2, "3": 3 }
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
catCOMappingSchema.index({ 
  subjectId: 1,
  catNumber: 1,
  regulation: 1,
  academicYear: 1,
  section: 1
}, { unique: true });

module.exports = mongoose.model("CATCOMapping", catCOMappingSchema);
const mongoose = require("mongoose");

const coAttainmentResultSchema = new mongoose.Schema({
  subjectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "StaffSubject",
    required: true
  },
  baseSubjectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "BaseSubject",
    required: true
  },
  subjectCode: { type: String, required: true },
  subjectName: { type: String, required: true },
  regulation: { type: String, required: true },
  academicYear: { type: String, required: true },
  section: { type: String, required: true },
  department: { type: String, required: true },
  
  // Class Average Net CO attainment percentages (dynamic)
  // Format: { "1": 85.5, "2": 72.3, ... }
  attainmentValues: {
    type: Map,
    of: Number,
    required: true
  },
  
  maxCo: { type: Number, default: 6 },
  studentCount: { type: Number, default: 0 },
  
  updatedAt: { type: Date, default: Date.now }
});

// Unique index per staff subject (which is already per section)
coAttainmentResultSchema.index({ subjectId: 1 }, { unique: true });
// Index for admin to fetch all sections for a base subject
coAttainmentResultSchema.index({ baseSubjectId: 1, academicYear: 1 });

module.exports = mongoose.model("COAttainmentResult", coAttainmentResultSchema);

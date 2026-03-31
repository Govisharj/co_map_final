const mongoose = require("mongoose");

const endSemUploadSchema = new mongoose.Schema({
  subjectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Subject",
    required: true
  },
  
  // Context
  subjectCode: { type: String, required: true },
  regulation: { type: String, required: true },
  department: { type: String, required: true },
  academicYear: { type: String, required: true },
  yearLevel: { type: Number, required: true },
  semester: { type: Number, required: true },
  section: { type: String, required: true },
  
  // Upload statistics
  totalStudents: { type: Number, required: true },
  uploadedCount: { type: Number, required: true },
  absentCount: { type: Number, default: 0 },
  skippedCount: { type: Number, default: 0 },
  
  // File info
  fileName: { type: String },
  
  // Metadata
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "Teacher" },
  uploadedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("EndSemUpload", endSemUploadSchema);

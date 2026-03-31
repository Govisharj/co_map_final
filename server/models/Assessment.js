const mongoose = require("mongoose");

const assessmentSchema = new mongoose.Schema({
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
  
  // Assessment Type
  assessmentType: {
    type: String,
    enum: ["CAT1", "CAT2", "SAT", "Assignment", "Attendance", "EndSem"],
    required: true
  },
  
  // Marks
  marksObtained: { type: Number, default: 0 },
  maxMarks: { type: Number, required: true },
  
  // Attendance specific (percentage)
  attendancePercentage: { type: Number },
  
  // Additional Info
  remarks: { type: String },
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "Teacher" },
  uploadedAt: { type: Date, default: Date.now }
});

// Compound index to prevent duplicate assessments
assessmentSchema.index({ 
  subjectId: 1, 
  studentId: 1, 
  assessmentType: 1 
}, { unique: true });

module.exports = mongoose.model("Assessment", assessmentSchema);

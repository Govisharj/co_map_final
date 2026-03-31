const mongoose = require("mongoose");

const enrollmentSchema = new mongoose.Schema({
  subjectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "StaffSubject",  // Changed from "Subject" to "StaffSubject"
    required: true
  },
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Student",
    required: true
  },
  
  // Enrollment Info
  enrolledBy: { type: mongoose.Schema.Types.ObjectId, ref: "Teacher" },
  enrolledAt: { type: Date, default: Date.now },
  
  // Status
  status: { 
    type: String, 
    enum: ["Active", "Completed", "Dropped", "Failed"], 
    default: "Active" 
  },
  
  // Final Grade (calculated later)
  finalMarks: { type: Number },
  grade: { type: String },
  isPassed: { type: Boolean }
});

// Prevent duplicate enrollments
enrollmentSchema.index({ subjectId: 1, studentId: 1 }, { unique: true });

module.exports = mongoose.model("Enrollment", enrollmentSchema);

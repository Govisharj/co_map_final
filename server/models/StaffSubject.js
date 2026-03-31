const mongoose = require("mongoose");

// Staff enrolls subjects they are teaching (links to BaseSubject)
const staffSubjectSchema = new mongoose.Schema({
  // Reference to Base Subject (Admin created)
  baseSubject: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "BaseSubject", 
    required: true 
  },
  
  // Staff who enrolled this subject
  staffId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "Teacher", 
    required: true 
  },
  staffName: { type: String, required: true },
  staffEmail: { type: String, required: true },
  
  // Copy of important fields for quick access (denormalized for performance)
  department: { type: String, required: true },
  regulation: { type: String, required: true },
  academicYear: { type: String, required: true },
  semester: { type: Number, required: true },
  yearLevel: { type: Number, required: true },
  subjectCode: { type: String, required: true },
  subjectName: { type: String, required: true },
  credits: { type: Number, required: true },
  subjectType: { type: String, required: true },
  numberOfExperiments: { type: Number, default: 0 },
  threshold: { type: Number, required: true }, // Read-only from base subject
  section: { type: String, required: true },
  
  // Class Info (Staff specific)
  className: { type: String }, // e.g., "3rd Year CSE A"
  
  // Student count (updated when students are uploaded)
  studentCount: { type: Number, default: 0 },
  
  // Status
  isActive: { type: Boolean, default: true },
  
  // Timestamps
  enrolledAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Unique index: Same staff can't enroll same base subject with same section twice
// But can enroll same base subject with different sections
staffSubjectSchema.index({ 
  baseSubject: 1,
  staffId: 1,
  section: 1
}, { unique: true });

// Index for faster queries
staffSubjectSchema.index({ staffId: 1, isActive: 1 });
staffSubjectSchema.index({ department: 1, regulation: 1 });
staffSubjectSchema.index({ regulation: 1, academicYear: 1 });

module.exports = mongoose.model("StaffSubject", staffSubjectSchema);

const mongoose = require("mongoose");

const subjectSchema = new mongoose.Schema({
  // Basic Info
  department: { type: String, required: true }, // CSE, ECE, etc.
  regulation: { type: String, required: true }, // R2021, R2023
  academicYear: { type: String, required: true }, // 2024-2025
  semester: { type: Number, required: true }, // 1-8
  yearLevel: { type: Number, required: true }, // 1-4
  
  // Subject Details
  subjectCode: { type: String, required: true },
  subjectName: { type: String, required: true },
  credits: { type: Number, required: true },
  subjectType: { type: String, enum: ["Theory", "Lab", "Project"], default: "Theory" },
  
  // Threshold (Set by Admin/HOD only)
  threshold: { type: Number, default: 50 }, // Pass percentage
  
  // Staff who enrolled this subject
  enrolledBy: { type: mongoose.Schema.Types.ObjectId, ref: "Teacher" },
  
  // Class Info
  className: { type: String }, // e.g., "3rd Year CSE A"
  section: { type: String, default: "A" }, // A, B, C
  
  // Teacher assigned (for staff enrollment)
  teacherName: { type: String },
  
  // Admin created flag
  isAdminCreated: { type: Boolean, default: false },
  
  // Timestamps
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Index for uniqueness
subjectSchema.index({ 
  subjectCode: 1, 
  regulation: 1, 
  academicYear: 1, 
  department: 1,
  section: 1,
  enrolledBy: 1
}, { unique: true, sparse: true });

module.exports = mongoose.model("Subject", subjectSchema);

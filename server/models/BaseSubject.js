const mongoose = require("mongoose");

// Admin creates base subjects (master data) - regulation-wise
const baseSubjectSchema = new mongoose.Schema({
  // Department & Regulation (Primary grouping)
  department: { type: String, required: true }, // CSE, ECE, MECH, etc.
  regulation: { type: String, required: true }, // R2017, R2021, R2023, etc.
  
  // Academic Info
  academicYear: { type: String, required: true }, // 2024-2025
  semester: { type: Number, required: true }, // 1-8
  yearLevel: { type: Number, required: true }, // 1-4
  
  // Subject Details
  subjectCode: { type: String, required: true }, // CS201, MA101, etc.
  subjectName: { type: String, required: true }, // Data Structures, Calculus
  credits: { type: Number, required: true }, // 3, 4, etc.
  subjectType: { 
    type: String, 
    enum: ["Theory", "Lab", "Project", "TCP"], 
    default: "Theory" 
  },
  
  // Lab related config
  numberOfExperiments: { type: Number, default: 0 },
  
  // Sections Configuration (Set by Admin)
  numberOfSections: { type: Number, default: 1, min: 1, max: 10 }, // How many sections (1-10)
  availableSections: [{ type: String }], // ["A", "B", "C"] - auto-generated based on numberOfSections
  
  // Threshold (Set by Admin/HOD only)
  threshold: { type: Number, default: 50, min: 0, max: 100 }, // Pass percentage
  
  // Section
  section: { type: String }, // Optional - staff will specify when enrolling
  
  // Created by Admin
  createdBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "Teacher", 
    required: true 
  },
  
  // Status
  isActive: { type: Boolean, default: true },
  
  // Timestamps
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Unique index: Same subject can't be created twice for same regulation, department, year, semester
baseSubjectSchema.index({ 
  department: 1,
  regulation: 1,
  subjectCode: 1,
  academicYear: 1,
  semester: 1
}, { unique: true });

// Index for faster queries
baseSubjectSchema.index({ department: 1, regulation: 1 });
baseSubjectSchema.index({ regulation: 1, academicYear: 1 });

// Pre-save middleware to auto-generate available sections
baseSubjectSchema.pre('save', function() {
  if (this.isModified('numberOfSections') || this.isNew) {
    const sections = [];
    for (let i = 0; i < this.numberOfSections; i++) {
      sections.push(String.fromCharCode(65 + i)); // A, B, C, D, etc.
    }
    this.availableSections = sections;
  }
});

module.exports = mongoose.models.BaseSubject || mongoose.model("BaseSubject", baseSubjectSchema);

const mongoose = require("mongoose");

const labExperimentMarksSchema = new mongoose.Schema({
  subjectId: { type: mongoose.Schema.Types.ObjectId, ref: "StaffSubject", required: true },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
  experimentMarks: {
    type: Map,
    of: Number, // e.g., { "1": 10, "2": 9, ... }
    default: {}
  },
  totalMarks: { type: Number, default: 0 },
  averageMarks: { type: Number, default: 0 },
  updatedAt: { type: Date, default: Date.now }
});

labExperimentMarksSchema.index({ subjectId: 1, studentId: 1 }, { unique: true });

module.exports = mongoose.model("LabExperimentMarks", labExperimentMarksSchema);

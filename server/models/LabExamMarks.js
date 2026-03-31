const mongoose = require("mongoose");

const labExamMarksSchema = new mongoose.Schema({
  subjectId: { type: mongoose.Schema.Types.ObjectId, ref: "StaffSubject", required: true },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
  examType: { type: String, enum: ["MidModelLab", "ModelLab", "EndSemLab"], required: true },
  marks: { type: Number, required: true },
  maxMarks: { type: Number, required: true },
  updatedAt: { type: Date, default: Date.now }
});

labExamMarksSchema.index({ subjectId: 1, studentId: 1, examType: 1 }, { unique: true });

module.exports = mongoose.model("LabExamMarks", labExamMarksSchema);

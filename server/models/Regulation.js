const mongoose = require("mongoose");

const regulationSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true }, // e.g., "R2021", "R2023"
  name: { type: String, required: true },
  startYear: { type: Number, required: true },
  endYear: { type: Number },
  department: { type: String, required: true },
  description: { type: String },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Regulation", regulationSchema);

const mongoose = require("mongoose");
const {
  validatePartsUniqueQuestionNumbers
} = require("../utils/regulationQuestionTemplate");

const questionItemSchema = new mongoose.Schema(
  {
    number: { type: Number, required: true },
    maxMark: { type: Number, required: true },
    type: { type: String, enum: ["direct", "either_or_a", "either_or_b"], default: "direct" }
  },
  { _id: false }
);

const partSchema = new mongoose.Schema(
  {
    label: { type: String, required: true },
    questionType: { type: String, enum: ["direct", "either_or"], default: "direct" },
    questions: { type: [questionItemSchema], default: [] }
  },
  { _id: false }
);

const regulationQuestionTemplateSchema = new mongoose.Schema({
  regulation: { type: String, required: true },

  examType: {
    type: String,
    required: true,
    enum: ["ENDSEM", "CAT"]
  },

  /** @deprecated Prefer `parts`. Kept for legacy documents; migrated on save. */
  questions: { type: [questionItemSchema], default: undefined },

  parts: { type: [partSchema], default: undefined },

  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Mongoose 9+: document hooks use async/throw; `next` is not passed as a function.
regulationQuestionTemplateSchema.pre("validate", async function () {
  if ((!this.parts || this.parts.length === 0) && this.questions && this.questions.length) {
    this.parts = [{ label: "General", questions: this.questions }];
  }
  if (!this.parts || this.parts.length === 0) {
    throw new Error("Add at least one part with questions");
  }
  for (const p of this.parts) {
    if (!p.questions || p.questions.length === 0) {
      throw new Error(`Part "${p.label || "Unnamed"}" must have at least one question`);
    }
  }
  const dup = validatePartsUniqueQuestionNumbers(this.parts);
  if (dup) throw new Error(dup);
});

regulationQuestionTemplateSchema.set("toJSON", {
  transform(doc, ret) {
    if ((!ret.parts || ret.parts.length === 0) && ret.questions && ret.questions.length) {
      ret.parts = [
        {
          label: "General",
          questions: ret.questions.map((q) => ({
            number: q.number,
            maxMark: q.maxMark
          }))
        }
      ];
    }
    return ret;
  }
});

// 👉 UNIQUE per regulation + examType
regulationQuestionTemplateSchema.index(
  { regulation: 1, examType: 1 },
  { unique: true }
);

module.exports =
  mongoose.models.RegulationQuestionTemplate ||
  mongoose.model("RegulationQuestionTemplate", regulationQuestionTemplateSchema);

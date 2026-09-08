import mongoose from "mongoose";

const questionSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    prompt: { type: String, required: true },
    options: { type: [String], required: true },
    answer: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const experimentSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true, trim: true },
    subject: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    symbol: { type: String, required: true },
    tone: { type: String, required: true },
    duration: { type: String, required: true },
    description: { type: String, required: true },
    objective: { type: String, required: true },
    equipment: { type: String, required: true },
    quiz: {
      questions: { type: [questionSchema], default: [] },
    },
  },
  { timestamps: true },
);

export default mongoose.model("Experiment", experimentSchema);

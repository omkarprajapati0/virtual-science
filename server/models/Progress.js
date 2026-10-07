import mongoose from "mongoose";

const progressSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    experiment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Experiment",
      required: true,
    },
    status: {
      type: String,
      enum: ["not_started", "in_progress", "completed"],
      default: "not_started",
    },
    completionPercent: { type: Number, min: 0, max: 100, default: 0 },
    quizScore: { type: Number, min: 0, max: 100, default: null },
    attempts: { type: Number, min: 0, default: 0 },
    legacyAttempts: { type: Number, min: 0, default: 0 },
    attemptsMigrated: { type: Boolean, default: false },
    lastAttemptAt: { type: Date, default: null },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

progressSchema.index({ user: 1, experiment: 1 }, { unique: true });

export default mongoose.model("Progress", progressSchema);

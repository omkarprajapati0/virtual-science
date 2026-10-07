import mongoose from 'mongoose';

const quizAttemptSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  experiment: { type: mongoose.Schema.Types.ObjectId, ref: 'Experiment', required: true },
  requestId: { type: String, required: true },
  answers: { type: mongoose.Schema.Types.Mixed, required: true },
  marks: Number,
  total: Number,
  percentage: Number,
}, { timestamps: true });
quizAttemptSchema.index({ user: 1, requestId: 1 }, { unique: true });
export default mongoose.model('QuizAttempt', quizAttemptSchema);

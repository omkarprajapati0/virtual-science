import Experiment from "../models/Experiment.js";
import Progress from "../models/Progress.js";

function validationError(message) {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
}

export async function getDashboardProgress(request, response) {
  const progress = await Progress.find({ user: request.user._id })
    .populate("experiment", "id title subject")
    .sort({ completedAt: -1, updatedAt: -1 })
    .lean();
  const completed = progress.filter((item) => item.status === "completed");
  const scored = progress.filter((item) => typeof item.quizScore === "number");
  const averageScore = scored.length
    ? Math.round(
        scored.reduce((total, item) => total + item.quizScore, 0) /
          scored.length,
      )
    : 0;

  response.json({
    success: true,
    data: {
      completedExperiments: completed.length,
      totalExperiments: await Experiment.countDocuments(),
      averageScore,
      progressPercentage: Math.round(
        (completed.length / Math.max(1, await Experiment.countDocuments())) *
          100,
      ),
      recentActivity: progress.slice(0, 5),
    },
  });
}

export async function saveProgress(request, response) {
  const { experimentId, score, completed = true } = request.body || {};
  if (typeof experimentId !== "string" || !experimentId.trim())
    throw validationError("experimentId is required");
  if (!Number.isFinite(score) || score < 0 || score > 100)
    throw validationError("score must be between 0 and 100");

  const experiment = await Experiment.findOne({ id: experimentId.trim() });
  if (!experiment) {
    const error = new Error("Experiment not found");
    error.statusCode = 404;
    throw error;
  }

  const now = new Date();
  const progress = await Progress.findOneAndUpdate(
    { user: request.user._id, experiment: experiment._id },
    {
      $set: {
        status: completed ? "completed" : "in_progress",
        completionPercent: completed ? 100 : 0,
        quizScore: Math.round(score),
        lastAttemptAt: now,
        ...(completed ? { completedAt: now } : {}),
      },
      $inc: { attempts: 1 },
    },
    { returnDocument: "after", upsert: true, setDefaultsOnInsert: true },
  ).populate("experiment", "id title subject");

  response.status(201).json({ success: true, data: progress });
}

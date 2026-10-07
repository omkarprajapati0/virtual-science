import Experiment from "../models/Experiment.js";
import Progress from "../models/Progress.js";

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

// The former score-only endpoint accepted forged marks. Keep the URL as an
// answer-based compatibility route and calculate marks on the server.
export { submitQuiz as saveProgress } from "./quizController.js";

import Experiment from '../models/Experiment.js';
import Progress from '../models/Progress.js';
import QuizAttempt from '../models/QuizAttempt.js';
import { gradeAssessment } from '../services/questionBank.js';

const problem = (message, statusCode = 400) => Object.assign(new Error(message), { statusCode });
const publicQuiz = experiment => ({
  title: `${experiment.title} Quiz`,
  experimentPath: `/virtual-lab/${experiment.id}`,
  questions: experiment.quiz.questions.map(({ id, prompt, options }) => ({ id, prompt, options })),
});

async function findQuiz(id) {
  if (typeof id !== 'string' || !id.trim()) throw problem('Choose an experiment.');
  const experiment = await Experiment.findOne({ id }).lean();
  if (!experiment?.quiz?.questions?.length) throw problem('Quiz not found for this experiment.', 404);
  return experiment;
}

export async function listQuizzes(request, response) {
  const rows = await Experiment.find({ 'quiz.questions.0': { $exists: true } }).select('id title subject').lean();
  response.json({ success: true, data: rows });
}

export async function getQuiz(request, response) {
  response.json({ success: true, data: publicQuiz(await findQuiz(request.params.id)) });
}

export async function submitQuiz(request, response) {
  const { requestId, answers } = request.body || {};
  if (typeof requestId !== 'string' || !/^[a-zA-Z0-9-]{12,80}$/.test(requestId)) throw problem('A valid submission ID is required.');
  const experiment = await findQuiz(request.params.id || request.body?.experimentId);
  const grade = gradeAssessment(experiment.quiz.questions, answers);
  let attempt;
  try {
    attempt = await QuizAttempt.findOneAndUpdate(
      { user: request.user._id, requestId },
      { $setOnInsert: { experiment: experiment._id, answers, ...grade } },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
    );
  } catch (error) {
    if (error.code !== 11000) throw error;
    attempt = await QuizAttempt.findOne({ user: request.user._id, requestId });
  }
  if (String(attempt.experiment) !== String(experiment._id)) throw problem('Submission ID already used for a different quiz.');

  // Rebuild this summary from immutable attempts. Retrying after a lost response
  // repairs the summary without counting the same submission a second time.
  const filter = { user: request.user._id, experiment: experiment._id };
  const [count, latest] = await Promise.all([
    QuizAttempt.countDocuments(filter),
    QuizAttempt.findOne(filter).sort({ createdAt: -1, _id: -1 }).lean(),
  ]);
  const update = { status: 'completed', completionPercent: 100, quizScore: latest.percentage, attempts: count, lastAttemptAt: latest.createdAt, completedAt: latest.createdAt };
  try {
    await Progress.updateOne(filter, { $setOnInsert: { user: request.user._id, experiment: experiment._id } }, { upsert: true });
  } catch (error) { if (error.code !== 11000) throw error; }
  // A slow older submission must not replace a newer score or attempt count.
  await Progress.updateOne({ ...filter, $or: [{ lastAttemptAt: null }, { lastAttemptAt: { $lte: latest.createdAt } }] }, [
    { $set: { legacyAttempts: { $cond: [{ $ifNull: ['$attemptsMigrated', false] }, '$legacyAttempts', { $ifNull: ['$attempts', 0] }] }, attemptsMigrated: true } },
    { $set: { ...update, attempts: { $max: ['$attempts', { $add: ['$legacyAttempts', count] }] } } },
  ], { updatePipeline: true });
  response.status(201).json({ success: true, data: {
    attempt,
    review: experiment.quiz.questions.map(q => ({ id: q.id, prompt: q.prompt, options: q.options, answer: q.answer, selected: attempt.answers[q.id] })),
  } });
}

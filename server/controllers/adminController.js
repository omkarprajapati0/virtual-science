import Experiment from "../models/Experiment.js";
import Progress from "../models/Progress.js";
import User from "../models/User.js";

const editableFields = [
  "id",
  "title",
  "subject",
  "category",
  "symbol",
  "tone",
  "duration",
  "description",
  "objective",
  "equipment",
];

function validationError(message) {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
}

function pickExperimentFields(body = {}) {
  return Object.fromEntries(
    editableFields
      .filter((field) => body[field] !== undefined)
      .map((field) => [field, body[field]]),
  );
}

function validateExperiment(data) {
  const missing = [
    "id",
    "title",
    "subject",
    "category",
    "symbol",
    "tone",
    "duration",
    "description",
    "objective",
    "equipment",
  ].find((field) => !String(data[field] || "").trim());
  if (missing) throw validationError(`${missing} is required`);
}

function validateExperimentUpdate(data) {
  const fields = Object.entries(data);
  if (fields.length === 0)
    throw validationError("Provide at least one experiment field to update");
  const emptyField = fields.find(([, value]) => !String(value ?? "").trim());
  if (emptyField) throw validationError(`${emptyField[0]} cannot be empty`);
}

export async function listAdminExperiments(request, response) {
  const experiments = await Experiment.find()
    .select("-__v")
    .sort({ createdAt: -1 })
    .lean();
  response.json({ success: true, data: experiments });
}

export async function createExperiment(request, response) {
  const data = pickExperimentFields(request.body);
  validateExperiment(data);
  const experiment = await Experiment.create(data);
  response.status(201).json({ success: true, data: experiment });
}

export async function updateExperiment(request, response) {
  const data = pickExperimentFields(request.body);
  validateExperimentUpdate(data);
  const experiment = await Experiment.findOneAndUpdate(
    { id: request.params.id },
    { $set: data },
    { returnDocument: "after", runValidators: true },
  )
    .select("-__v")
    .lean();
  if (!experiment) {
    const error = new Error("Experiment not found");
    error.statusCode = 404;
    throw error;
  }
  response.json({ success: true, data: experiment });
}

export async function deleteExperiment(request, response) {
  const experiment = await Experiment.findOneAndDelete({
    id: request.params.id,
  });
  if (!experiment) {
    const error = new Error("Experiment not found");
    error.statusCode = 404;
    throw error;
  }
  await Progress.deleteMany({ experiment: experiment._id });
  response.json({
    success: true,
    data: { id: experiment.id, message: "Experiment deleted" },
  });
}

export async function listStudents(request, response) {
  const students = await User.find({ role: "student" })
    .select("name email role createdAt")
    .sort({ createdAt: -1 })
    .lean();
  response.json({ success: true, data: students });
}

export async function listStudentProgress(request, response) {
  const progress = await Progress.find()
    .populate("user", "name email")
    .populate("experiment", "id title subject")
    .sort({ updatedAt: -1 })
    .lean();
  response.json({ success: true, data: progress });
}

export async function listQuizPerformance(request, response) {
  const performance = await Progress.find({ quizScore: { $ne: null } })
    .populate("user", "name email")
    .populate("experiment", "id title subject")
    .sort({ quizScore: -1, updatedAt: -1 })
    .lean();
  response.json({
    success: true,
    data: performance.map((item) => ({
      id: item._id,
      student: item.user,
      experiment: item.experiment,
      score: item.quizScore,
      attempts: item.attempts,
      completedAt: item.completedAt,
    })),
  });
}

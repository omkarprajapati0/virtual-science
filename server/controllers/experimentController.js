import Experiment from "../models/Experiment.js";

export async function listExperiments(request, response) {
  const experiments = await Experiment.find().select("-__v -quiz.questions.answer").lean();
  response.json({ success: true, data: experiments });
}

export async function getExperiment(request, response) {
  const experiment = await Experiment.findOne({ id: request.params.id })
    .select("-__v -quiz.questions.answer")
    .lean();

  if (!experiment) {
    const error = new Error("Experiment not found");
    error.statusCode = 404;
    throw error;
  }

  response.json({ success: true, data: experiment });
}

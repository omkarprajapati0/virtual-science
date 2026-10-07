import Experiment from '../models/Experiment.js';
import { experiments } from '../../src/data/experiments.js';
import { quizQuestions } from '../../src/data/quizQuestions.js';

export async function ensureExperimentCatalog() {
  // Preserve document IDs, teacher edits and all student progress references.
  for (const experiment of experiments) {
    await Experiment.updateOne({ id: experiment.id }, { $setOnInsert: {
      ...experiment,
      quiz: { questions: quizQuestions[experiment.id]?.questions || [] },
    } }, { upsert: true, runValidators: true });
    await Experiment.updateOne({ id: experiment.id, 'quiz.questions.0': { $exists: false } }, {
      $set: { 'quiz.questions': quizQuestions[experiment.id]?.questions || [] },
    }, { runValidators: true });
  }
}

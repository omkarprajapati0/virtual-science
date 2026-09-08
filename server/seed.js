import { connectDatabase, disconnectDatabase } from "./config/database.js";
import { quizQuestions } from "../src/data/quizQuestions.js";
import { experiments } from "../src/data/experiments.js";
import Experiment from "./models/Experiment.js";

const seedExperiments = experiments.map((experiment) => ({
  ...experiment,
  quiz: quizQuestions[experiment.id]
    ? { questions: quizQuestions[experiment.id].questions }
    : { questions: [] },
}));

try {
  await connectDatabase();
  await Experiment.deleteMany({});
  const inserted = await Experiment.insertMany(seedExperiments);
  console.log(`Seeded ${inserted.length} experiments`);
} catch (error) {
  console.error("Database seed failed", error);
  process.exitCode = 1;
} finally {
  await disconnectDatabase();
}

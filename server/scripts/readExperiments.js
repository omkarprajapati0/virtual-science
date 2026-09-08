import { connectDatabase, disconnectDatabase } from "../config/database.js";
import Experiment from "../models/Experiment.js";

try {
  await connectDatabase();
  const experiments = await Experiment.find().select("-__v").lean();
  console.log(
    JSON.stringify({
      count: experiments.length,
      titles: experiments.map(({ title }) => title),
    }),
  );
} catch (error) {
  console.error("Experiment read failed", error.message);
  process.exitCode = 1;
} finally {
  await disconnectDatabase();
}

import {
  connectDatabase,
  disconnectDatabase,
  isDatabaseConnected,
} from "../config/database.js";
import Experiment from "../models/Experiment.js";

try {
  await connectDatabase();
  const count = await Experiment.countDocuments();
  console.log(
    JSON.stringify({
      connected: isDatabaseConnected(),
      experimentCount: count,
    }),
  );
} catch (error) {
  console.error("Database check failed", error.message);
  process.exitCode = 1;
} finally {
  await disconnectDatabase();
}

import { ensureExperimentCatalog } from "./services/seedCatalog.js";
import app from "./app.js";
import { connectDatabase, disconnectDatabase } from "./config/database.js";
import { env } from "./config/env.js";

const server = await (async () => {
  try {
    if (!env.jwtSecret)
      throw new Error("JWT_SECRET is required to start the API");
    if (env.nodeEnv === 'production' && !process.env.MONGO_URI)
      throw new Error('MONGO_URI is required for the hosted database');
    await connectDatabase();
    await ensureExperimentCatalog();
    return app.listen(env.port, () => {
      console.log(`LabVerse API listening on port ${env.port}`);
    });
  } catch (error) {
    console.error(
      "Unable to start LabVerse API:",
      error.message,
    );
    process.exit(1);
  }
})();

async function shutdown(signal) {
  console.log(`${signal} received; closing API`);
  server?.close(async () => {
    await disconnectDatabase();
    process.exit(0);
  });
}

process.once("SIGINT", () => shutdown("SIGINT"));
process.once("SIGTERM", () => shutdown("SIGTERM"));

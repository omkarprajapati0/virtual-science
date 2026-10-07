import { connectDatabase, disconnectDatabase } from './config/database.js';
import { ensureExperimentCatalog } from './services/seedCatalog.js';
try {
  await connectDatabase();
  await ensureExperimentCatalog();
  console.log('Experiment catalog ready; existing experiments and progress preserved.');
} catch (error) {
  console.error('Database seed failed', error);
  process.exitCode = 1;
} finally {
  await disconnectDatabase();
}

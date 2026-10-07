import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import healthRoutes from "./routes/healthRoutes.js";
import apiRoutes from "./routes/index.js";

const app = express();
const allowedOrigins = env.corsOrigin.split(",").map((origin) => origin.trim());

app.use(
  cors({
    origin: (origin, callback) =>
      callback(null, !origin || allowedOrigins.includes(origin)),
  }),
);
app.use(express.json({ limit: "100kb" }));

app.use("/api/health", healthRoutes);
app.use("/api", apiRoutes);
// API errors must remain JSON; never return the frontend HTML for an API URL.
app.use("/api", notFoundHandler);

const webRoot = fileURLToPath(new URL("../dist/", import.meta.url));
if (existsSync(new URL("../dist/index.html", import.meta.url))) {
  app.use(express.static(webRoot));
} else {
  app.get("/", (request, response) => response.json({ success: true, data: { service: "virtual-science-lab-api", message: "Run npm run build to serve the app here." } }));
}

app.use(notFoundHandler);
app.use(errorHandler);

export default app;

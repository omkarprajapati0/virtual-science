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

app.get("/", (request, response) => {
  response.json({
    success: true,
    data: { service: "virtual-science-lab-api" },
  });
});
app.use("/api/health", healthRoutes);
app.use("/api", apiRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;

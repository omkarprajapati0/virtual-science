import { env } from "../config/env.js";
import { isDatabaseConnected } from "../config/database.js";

export function getHealth(request, response) {
  response.json({
    success: true,
    data: {
      status: "ok",
      service: "virtual-science-lab-api",
      environment: env.nodeEnv,
      database: isDatabaseConnected() ? "connected" : "disconnected",
      timestamp: new Date().toISOString(),
    },
  });
}

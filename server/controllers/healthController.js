import { env } from "../config/env.js";
import { isDatabaseConnected } from "../config/database.js";

export function getHealth(request, response) {
  const connected = isDatabaseConnected();
  response.status(connected ? 200 : 503).json({
    success: connected,
    data: {
      status: connected ? "ok" : "unavailable",
      service: "virtual-science-lab-api",
      environment: env.nodeEnv,
      database: connected ? "connected" : "disconnected",
      timestamp: new Date().toISOString(),
    },
  });
}

import dotenv from "dotenv";

dotenv.config({ path: new URL("../.env", import.meta.url) });

export const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT || 5000),
  corsOrigin:
    process.env.CORS_ORIGIN || "http://localhost:5173,http://localhost:5174",
  mongoUri:
    process.env.MONGO_URI || "mongodb://127.0.0.1:27017/virtual_science_lab",
  jwtSecret: process.env.JWT_SECRET || "",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "1h",
};

import mongoose from "mongoose";
import { env } from "./env.js";

mongoose.connection.on("connected", () => console.log("MongoDB connected"));
mongoose.connection.on("error", (error) =>
  console.error("MongoDB connection error", error),
);
mongoose.connection.on("disconnected", () =>
  console.log("MongoDB disconnected"),
);

export async function connectDatabase() {
  await mongoose.connect(env.mongoUri, {
    serverSelectionTimeoutMS: 5000,
  });
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
}

export function isDatabaseConnected() {
  return mongoose.connection.readyState === 1;
}

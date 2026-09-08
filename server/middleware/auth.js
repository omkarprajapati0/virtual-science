import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { env } from "../config/env.js";

function authError(message) {
  const error = new Error(message);
  error.statusCode = 401;
  return error;
}

export async function authenticateToken(request, response, next) {
  const header = request.get("authorization");
  const token = header?.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) return next(authError("Authentication required"));

  try {
    const payload = jwt.verify(token, env.jwtSecret);
    const user = await User.findById(payload.sub).lean();
    if (!user) return next(authError("User account not found"));
    request.user = user;
    next();
  } catch (error) {
    if (error.name === "TokenExpiredError")
      return next(authError("Token expired"));
    if (error.name === "JsonWebTokenError")
      return next(authError("Invalid token"));
    next(error);
  }
}

export function authorizeRoles(...roles) {
  return (request, response, next) => {
    if (!request.user || !roles.includes(request.user.role)) {
      const error = new Error(
        "You do not have permission to access this resource",
      );
      error.statusCode = 403;
      return next(error);
    }
    next();
  };
}

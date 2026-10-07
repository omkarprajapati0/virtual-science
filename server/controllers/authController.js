import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { env } from "../config/env.js";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validationError(message) {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
}

function publicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

function createToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), role: user.role },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn },
  );
}

export async function register(request, response) {
  const { name, email, password } = request.body || {};
  const normalizedEmail =
    typeof email === "string" ? email.trim().toLowerCase() : "";

  if (typeof name !== "string" || !name.trim() || name.trim().length > 100)
    throw validationError("A valid name is required");
  if (!emailPattern.test(normalizedEmail) || normalizedEmail.length > 254)
    throw validationError("A valid email is required");
  if (
    typeof password !== "string" ||
    password.length < 8 ||
    Buffer.byteLength(password, "utf8") > 72
  )
    throw validationError("Password must be at least 8 characters and no more than 72 UTF-8 bytes");
  if (await User.exists({ email: normalizedEmail })) {
    const error = new Error("An account with this email already exists");
    error.statusCode = 409;
    throw error;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    role: "student",
  });
  response
    .status(201)
    .json({
      success: true,
      data: {
        user: publicUser(user),
        token: createToken(user),
        message: "Your account is ready.",
      },
    });
}

export async function login(request, response) {
  const { email, password } = request.body || {};
  const normalizedEmail =
    typeof email === "string" ? email.trim().toLowerCase() : "";
  const user = await User.findOne({ email: normalizedEmail }).select(
    "+passwordHash",
  );
  const validPassword =
    user && typeof password === "string"
      ? await bcrypt.compare(password, user.passwordHash)
      : false;

  if (!user || !validPassword) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  response.json({
    success: true,
    data: { token: createToken(user), user: publicUser(user) },
  });
}

export function logout(request, response) {
  response.json({
    success: true,
    data: { message: "Logged out. Remove the token from the client." },
  });
}

export function currentUser(request, response) {
  response.json({ success: true, data: { user: publicUser(request.user) } });
}

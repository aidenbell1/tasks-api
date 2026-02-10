import "dotenv/config";
import express from "express";
import { prisma } from "./lib/prisma";
import { register, login } from "./routes/auth";
import { serializeUser } from "./utils/userSerializer";
import {
  ValidationError,
  ConflictError,
  InternalError,
  AuthError,
} from "./errors/baseError";

const app = express();
app.use(express.json());

app.get("/health", async (_req, res) => {
  const userCount = await prisma.user.count();
  res.json({ status: "ok", userCount });
});

app.post("/register", async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    res.status(400).json({ err: "One or more fields are missing" });
    return;
  }

  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string"
  ) {
    res.status(400).json({ err: "One or more fields are invalid" });
    return;
  }
  try {
    const response = await register(name, email, password);
    const { token, user } = response;
    res.status(201).json({ token, user: serializeUser(user) });
  } catch (err) {
    if (err instanceof ConflictError) {
      res.status(409).json({ err: `${err.message}` });
      return;
    } else if (err instanceof ValidationError) {
      res.status(400).json({ err: `${err.message}` });
      return;
    } else if (err instanceof InternalError) {
      res.status(500).json({ err: `${err.message}` });
      return;
    } else {
      res.status(500).json({ err: "Internal server error" });
    }
    return;
  }
});

app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400).json({ err: "One or more fields missing" });
    return;
  }

  if (typeof email !== "string" || typeof password !== "string") {
    res.status(400).json({ err: "One or more fields is invalid" });
    return;
  }

  try {
    const response = await login(email, password);
    const { token, user } = response;
    res.status(200).json({ token, user: serializeUser(user) });
  } catch (err) {
    if (err instanceof ValidationError) {
      res.status(400).json({ err: `${err.message}` });
      return;
    } else if (err instanceof AuthError) {
      res.status(401).json({ err: `${err.message}` });
      return;
    } else if (err instanceof InternalError) {
      res.status(500).json({ err: `${err.message}` });
      return;
    } else {
      res.status(500).json({ err: "Internal server error" });
    }
    return;
  }
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});

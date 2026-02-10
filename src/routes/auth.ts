import * as bcrypt from "bcryptjs";
import { createUser, findUserByEmail } from "../services/authService";
import { issueAccessToken } from "../utils/jwt";
import { AuthResponse } from "../types/AuthResponse";
import {
  ConflictError,
  InternalError,
  ValidationError,
  AuthError,
} from "../errors/baseError";

export const register = async (
  name: string,
  email: string,
  password: string,
): Promise<AuthResponse> => {
  // Basic validation
  if (!name || !email || !password) {
    throw new ValidationError("Missing required fields");
  }

  const normalizedName = String(name).trim();
  const normalizedEmail = String(email).trim().toLowerCase();
  const rawPassword = String(password);

  if (normalizedName.length === 0) {
    throw new ValidationError("Name is required");
  }

  // (Keep your simple rule for now; you can replace with real email validation later)
  if (normalizedEmail.length < 12) {
    throw new ValidationError("Email is not valid");
  }

  if (rawPassword.length < 8) {
    throw new ValidationError("Password must be at least 8 characters");
  }

  // Existence check (nice error message)
  const found = await findUserByEmail(normalizedEmail);
  if (found) {
    throw new ConflictError("Email already exists");
  }

  // Hash password
  let passwordHash: string;
  try {
    passwordHash = await bcrypt.hash(rawPassword, 10);
  } catch {
    throw new InternalError("Failed to hash password");
  }

  // Create user (also handles race-condition duplicates via P2002 in createUser)
  try {
    const user = await createUser(
      normalizedName,
      normalizedEmail,
      passwordHash,
    );
    const token: string = issueAccessToken(user);
    return { token, user };
  } catch (err) {
    // Preserve intentional domain errors
    if (err instanceof ConflictError) throw err;
    if (err instanceof ValidationError) throw err;
    if (err instanceof InternalError) throw err;

    throw new InternalError("Could not create new user");
  }
};

export const login = async (
  email: string,
  password: string,
): Promise<AuthResponse> => {
  // Basic validation
  if (!email || !password) {
    throw new ValidationError("Missing required fields");
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const rawPassword = String(password);

  // (Keep your simple rule for now; you can replace with real email validation later)
  if (normalizedEmail.length < 12) {
    throw new ValidationError("Email is not valid");
  }

  if (rawPassword.length < 8) {
    throw new ValidationError("Password must be at least 8 characters");
  }

  try {
    const user = await findUserByEmail(normalizedEmail);
    if (!user) {
      throw new AuthError("Invalid credentials");
    }
    if (!(await bcrypt.compare(rawPassword, user.password))) {
      throw new AuthError("Invalid credentials");
    }
    const token = issueAccessToken(user);
    return { token, user };
  } catch (err) {
    // Preserve intentional domain errors
    if (err instanceof AuthError) throw err;
    if (err instanceof ValidationError) throw err;
    if (err instanceof InternalError) throw err;

    throw new InternalError("Could not log user in.");
  }
};

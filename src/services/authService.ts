import { prisma } from "../lib/prisma";
import { User, Prisma } from "@prisma/client";
import { ConflictError, InternalError } from "../errors/baseError";

export const existingUser = async (email: string): Promise<User | null> => {
  const normalizedEmail = email.trim().toLowerCase();

  try {
    return await prisma.user.findFirst({
      where: { email: normalizedEmail },
    });
  } catch (err) {
    throw new InternalError("Database failure while checking existing user");
  }
};

export const createUser = async (
  name: string,
  email: string,
  passwordHash: string,
): Promise<User> => {
  const normalizedEmail = email.trim().toLowerCase();

  try {
    return await prisma.user.create({
      data: {
        name: name.trim(),
        email: normalizedEmail,
        password: passwordHash,
      },
    });
  } catch (err) {
    // If a race condition happens (two requests at once), Prisma will throw a unique constraint error
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2002"
    ) {
      throw new ConflictError("Email already exists");
    }

    throw new InternalError("Database failure while creating user");
  }
};

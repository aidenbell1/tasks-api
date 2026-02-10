import { User } from "@prisma/client";
import * as jwt from "jsonwebtoken";
import { InternalError } from "../errors/baseError";

export function issueAccessToken(user: User) {
  const id = user.id;

  const payload = { userId: id };
  const options = { expiresIn: 86400 };
  const secretKey = process.env.JWT_SECRET;

  if (!secretKey) {
    throw new InternalError();
  }

  const secret: string = secretKey;
  return jwt.sign(payload, secret, options);
}

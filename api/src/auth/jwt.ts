import jwt from "jsonwebtoken";
import { env } from "../env.js";

export type TokenPayload = { sub: string };

export function sign(userId: string): string {
  return jwt.sign({ sub: userId }, env.JWT_SECRET, { expiresIn: "30d" });
}

export function verify(token: string): TokenPayload {
  const decoded = jwt.verify(token, env.JWT_SECRET);
  if (typeof decoded === "string" || !decoded.sub) throw new Error("invalid token");
  return { sub: String(decoded.sub) };
}

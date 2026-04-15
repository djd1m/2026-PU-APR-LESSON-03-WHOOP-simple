import type { FastifyReply, FastifyRequest } from "fastify";
import { verify } from "./jwt.js";

declare module "fastify" {
  interface FastifyRequest {
    userId?: string;
  }
}

export async function requireUser(req: FastifyRequest, reply: FastifyReply) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return reply.code(401).send({ error: "missing bearer token" });
  }
  try {
    const { sub } = verify(header.slice(7));
    req.userId = sub;
  } catch {
    return reply.code(401).send({ error: "invalid token" });
  }
}

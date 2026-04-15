import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { prisma } from "../db.js";
import { requireUser } from "../auth/middleware.js";

const todayUTC = () => {
  const n = new Date();
  return new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate()));
};

const historyQuery = z.object({
  days: z.coerce.number().int().min(1).max(365).default(7),
});

export async function scoreRoutes(app: FastifyInstance) {
  app.addHook("preHandler", requireUser);

  app.get("/scores/today", async (req) => {
    const score = await prisma.score.findUnique({
      where: { userId_date: { userId: req.userId!, date: todayUTC() } },
    });
    return score;
  });

  app.get("/scores/history", async (req, reply) => {
    const parsed = historyQuery.safeParse(req.query);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.issues });
    const since = todayUTC();
    since.setUTCDate(since.getUTCDate() - (parsed.data.days - 1));
    return prisma.score.findMany({
      where: { userId: req.userId!, date: { gte: since } },
      orderBy: { date: "asc" },
    });
  });
}

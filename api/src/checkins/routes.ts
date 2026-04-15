import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { prisma } from "../db.js";
import { requireUser } from "../auth/middleware.js";
import { recomputeForUserDate } from "../scores/compute.js";

const dateOnly = (d: Date) => {
  const copy = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  return copy;
};

const checkinBody = z.object({
  date: z.string().optional(),
  sleepHrs: z.number().min(0).max(16),
  sleepQual: z.number().int().min(1).max(5),
  stress: z.number().int().min(1).max(5),
  exerciseMin: z.number().int().min(0).max(600),
  mood: z.number().int().min(1).max(5),
});

const rangeQuery = z.object({
  from: z.string().optional(),
  to: z.string().optional(),
});

export async function checkinRoutes(app: FastifyInstance) {
  app.addHook("preHandler", requireUser);

  app.post("/checkins", async (req, reply) => {
    const parsed = checkinBody.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.issues });

    const date = dateOnly(parsed.data.date ? new Date(parsed.data.date) : new Date());

    const { date: _date, ...data } = parsed.data;
    const checkin = await prisma.checkIn.upsert({
      where: { userId_date: { userId: req.userId!, date } },
      update: data,
      create: { userId: req.userId!, date, ...data },
    });
    const score = await recomputeForUserDate(req.userId!, date);
    return { checkin, score };
  });

  app.get("/checkins", async (req, reply) => {
    const parsed = rangeQuery.safeParse(req.query);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.issues });

    const where: { userId: string; date?: { gte?: Date; lte?: Date } } = {
      userId: req.userId!,
    };
    if (parsed.data.from || parsed.data.to) {
      where.date = {};
      if (parsed.data.from) where.date.gte = dateOnly(new Date(parsed.data.from));
      if (parsed.data.to) where.date.lte = dateOnly(new Date(parsed.data.to));
    }
    return prisma.checkIn.findMany({ where, orderBy: { date: "desc" } });
  });
}

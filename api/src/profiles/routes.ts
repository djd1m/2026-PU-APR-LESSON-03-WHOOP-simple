import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { prisma } from "../db.js";
import { requireUser } from "../auth/middleware.js";

const profileUpdate = z.object({
  workType: z.enum(["remote", "office", "hybrid"]).optional(),
  typicalSleepHrs: z.number().min(0).max(16).optional(),
  stressBaseline: z.number().int().min(1).max(5).optional(),
  wearable: z.enum(["none", "whoop", "apple", "mi"]).optional(),
  language: z.string().length(2).optional(),
  finishOnboarding: z.boolean().optional(),
});

export async function profileRoutes(app: FastifyInstance) {
  app.addHook("preHandler", requireUser);

  app.get("/me", async (req) => {
    const user = await prisma.user.findUnique({
      where: { id: req.userId! },
      select: { id: true, email: true, createdAt: true, profile: true },
    });
    return user;
  });

  app.put("/me/profile", async (req, reply) => {
    const parsed = profileUpdate.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.issues });

    const { finishOnboarding, ...rest } = parsed.data;
    const data = {
      ...rest,
      ...(finishOnboarding ? { onboardedAt: new Date() } : {}),
    };
    const profile = await prisma.profile.upsert({
      where: { userId: req.userId! },
      update: data,
      create: { userId: req.userId!, ...data },
    });
    return profile;
  });
}

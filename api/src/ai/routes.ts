import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { prisma } from "../db.js";
import { requireUser } from "../auth/middleware.js";
import { chatCompletion } from "./openai.js";

const coachBody = z.object({
  context: z.enum(["dashboard", "coach"]).default("dashboard"),
  force: z.boolean().optional(),
});

const todayUTC = () => {
  const n = new Date();
  return new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate()));
};

const SYSTEM_PROMPT = `Ты — персональный велнес-коуч для IT-специалистов, борющийся с выгоранием.
Отвечай по-русски, кратко (3–5 предложений), дружелюбно и без эмодзи.
Опирайся строго на переданные метрики (Recovery 0–100, Strain 0–21, Sleep 0–100) и последние чек-ины.
Дай одну конкретную рекомендацию на сегодня и одну короткую причину, почему.
Не ставь медицинские диагнозы. Если данных мало — предложи мягкое восстановление.`;

export async function aiRoutes(app: FastifyInstance) {
  app.addHook("preHandler", requireUser);

  app.post("/ai/coach", async (req, reply) => {
    const parsed = coachBody.safeParse(req.body ?? {});
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.issues });

    const today = todayUTC();
    const score = await prisma.score.findUnique({
      where: { userId_date: { userId: req.userId!, date: today } },
    });
    if (!score) return reply.code(404).send({ error: "no score for today — submit check-in first" });

    const fresh = score.aiHintAt && score.aiHintAt.getTime() > Date.now() - 20 * 60 * 60 * 1000;
    if (!parsed.data.force && fresh && score.aiHint) {
      return { hint: score.aiHint, cached: true };
    }

    const since = new Date(today);
    since.setUTCDate(since.getUTCDate() - 6);
    const recent = await prisma.checkIn.findMany({
      where: { userId: req.userId!, date: { gte: since } },
      orderBy: { date: "asc" },
    });

    const metrics = `Сегодня: Recovery=${score.recovery}/100, Strain=${score.strain}/21, Sleep=${score.sleep}/100.`;
    const history = recent
      .map(
        (c) =>
          `- ${c.date.toISOString().slice(0, 10)}: сон ${c.sleepHrs}ч (${c.sleepQual}/5), стресс ${c.stress}/5, активность ${c.exerciseMin}мин, настроение ${c.mood}/5`
      )
      .join("\n");

    try {
      const hint = await chatCompletion([
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: `${metrics}\n\nПоследние чек-ины:\n${history || "нет данных"}\n\nДай рекомендацию на сегодня.`,
        },
      ]);
      await prisma.score.update({
        where: { userId_date: { userId: req.userId!, date: today } },
        data: { aiHint: hint, aiHintAt: new Date() },
      });
      return { hint, cached: false };
    } catch (err) {
      return reply.code(502).send({ error: (err as Error).message });
    }
  });
}

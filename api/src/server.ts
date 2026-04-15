import Fastify from "fastify";
import cors from "@fastify/cors";
import { env } from "./env.js";
import { authRoutes } from "./auth/routes.js";
import { profileRoutes } from "./profiles/routes.js";
import { checkinRoutes } from "./checkins/routes.js";
import { scoreRoutes } from "./scores/routes.js";
import { aiRoutes } from "./ai/routes.js";

const app = Fastify({ logger: true });

await app.register(cors, { origin: true });

app.get("/health", async () => ({ ok: true }));

await app.register(authRoutes);
await app.register(profileRoutes);
await app.register(checkinRoutes);
await app.register(scoreRoutes);
await app.register(aiRoutes);

app.setErrorHandler((err, _req, reply) => {
  app.log.error(err);
  reply.code(err.statusCode ?? 500).send({ error: err.message });
});

try {
  await app.listen({ port: env.PORT, host: "0.0.0.0" });
} catch (err) {
  app.log.error(err);
  process.exit(1);
}

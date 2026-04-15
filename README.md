# whoop-simple — AI Wellness Companion

Self-hosted, Docker-native adaptation of the "AI Wellness Companion — Anti-Burnout Focus"
MVP. Distributed monolith: one API codebase, three containers (`web` · `api` · `postgres`).

## Stack

- **web** — React + TypeScript + Vite PWA, served by nginx (proxies `/api` → api).
- **api** — Node.js 20 + Fastify + Prisma; JWT auth; OpenAI-compatible AI gateway client.
- **postgres** — Postgres 16, named volume.

## Quickstart

```bash
cp .env.example .env
# edit .env — at minimum set POSTGRES_PASSWORD and JWT_SECRET,
# plus OPENAI_API_KEY if you want the AI coach
docker compose up --build
```

- Web UI: http://localhost:5173
- API:    http://localhost:4000

## Swapping the AI provider

`OPENAI_BASE_URL` and `OPENAI_MODEL` control the AI gateway. Point at any
OpenAI-compatible endpoint — OpenAI cloud, Azure OpenAI, vLLM, LiteLLM, or
a local Ollama shim (`http://host.docker.internal:11434/v1`). No code changes.

## Scope

Tracks Recovery (0–100), Strain (0–21), Sleep (0–100) from daily self-reported
check-ins and returns Russian-language coaching. Wearable integrations,
subscriptions, B2B, and English UI are explicitly out of scope for this MVP.

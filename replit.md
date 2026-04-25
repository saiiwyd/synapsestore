# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## AI Agent Marketplace

Main artifact at `/` — a futuristic hackathon demo app with:
- **Marketplace view**: Grid of AI agent cards (Refund Finder, Syllabus AI, etc.) with Hire modals and visible "Universal Passport ID" — mixes seeded and creator-published agents
- **Builder**: React Flow drag-and-drop visual workflow builder with Trigger/AI Logic/Action nodes, plus a "Publish" modal that auto-fills name/desc/tags from the flow and ships creator agents to the marketplace
- **Live Demo Terminal** (`/terminal`): Embedded CRT-style terminal where typing `/summon <ID>` fetches the agent's MCP-compatible Passport, then any free-text message chats with that agent's personality via Gemini in real time
- **My Agents**: Active and completed agent task tracker with status indicators
- **Earnings**: NIT-Coin wallet, transaction history, and "Agents Built" stat (creators earn 80% of every hire on their published agents)
- **Tech**: React + Vite, Tailwind, Framer Motion, @xyflow/react, Shadcn UI, Lucide icons
- **Theme**: GitHub Dark + Glassmorphism aesthetic

### Portable Agent Passports (MCP-compatible)
Every agent row carries a JSONB `passport_data` column and a unique `access_key`.
- **Public summoning**: `POST /api/summon/:agent_id` with `x-access-key: <key>` header (or `?key=`) returns the full passport so any external runtime (VS Code extension, Python script, Raspberry Pi, …) can "become" the agent.
- **Demo client shortcut**: `POST /api/terminal/summon/:agent_id` (Clerk-auth required) returns the same passport for the in-app Terminal page without exposing the access key to non-owners.
- **LLM proxy**: `POST /api/terminal/chat` runs Gemini 2.5 Flash with the passport's `system_prompt` so the terminal personality switch is real.
- **Owner credentials**: `GET /api/me/agents/:id/credentials` reveals the access key + curl example to the agent's creator only.
- Schema lives in `lib/db/src/schema/agents.ts`. Helpers in `artifacts/api-server/src/lib/passport.ts`. Routes in `artifacts/api-server/src/routes/summon.ts` (mounted **before** `meRouter` so its blanket `requireAuth` doesn't intercept the public `/summon/:id` route).

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

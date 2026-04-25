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
- **Marketplace view**: Grid of AI agent cards (Refund Finder, Syllabus AI, etc.) with Hire modals — mixes seeded and creator-published agents
- **Builder**: React Flow drag-and-drop visual workflow builder with Trigger/AI Logic/Action nodes, plus a "Publish" modal for shipping creator agents to the marketplace
- **My Agents**: Active and completed agent task tracker with status indicators
- **Earnings**: NIT-Coin wallet, transaction history, and "Agents Built" stat (creators earn 80% of every hire on their published agents)
- **Tech**: React + Vite, Tailwind, Framer Motion, @xyflow/react, Shadcn UI, Lucide icons
- **Theme**: GitHub Dark + Glassmorphism aesthetic

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

中文小说创作助手 — A Next.js web app that turns the `chinese-novelist` Claude Code skill into a browser-based novel writing platform. Users provide their own Anthropic API key; all project data is stored client-side in IndexedDB. Deployed to Cloudflare Workers via OpenNext.

## Commands

```bash
npm run dev          # Local development server
npm run build        # Production build (webpack, not turbopack)
npm run lint         # ESLint check
npx opennextjs-cloudflare build   # Build for Cloudflare
npx wrangler dev                     # Local Cloudflare Worker dev
npx wrangler deploy                  # Deploy to Cloudflare Workers
node scripts/embed-guides.js        # Regenerate src/lib/claude/prompts/guides.ts from skill markdown
```

## Architecture

### Deployment Constraint

**Must use Next.js 15, not 16.** Next.js 16 forces Turbopack, which produces chunk formats incompatible with `@opennextjs/cloudflare`. Do not upgrade Next.js without verifying OpenNext compatibility.

**No `export const runtime = "edge"` on API routes.** OpenNext requires edge runtime functions to be defined as separate functions. All routes use the default Node.js runtime.

### AI Integration Flow

All AI calls go through a single proxy route (`src/app/api/claude/route.ts`) that forwards to `api.anthropic.com/v1/messages`. The client (`src/lib/claude/client.ts`) provides two functions:
- `callClaude()` — non-streaming, used for planning/title/summary
- `streamClaude()` — streaming SSE, used for chapter writing

System prompts are assembled by builders in `src/lib/claude/prompts/` which inject detailed Chinese fiction writing guides from `guides.ts` (auto-generated from `.claude/skills/chinese-novelist/references/guides/*.md`).

### Data Layer

All persistence is client-side IndexedDB via Dexie (`src/lib/db/`), with three tables: `projects`, `chapters`, `preferences`. No server database.

### State Management

Three Zustand stores:
- `app-store` — API key (persisted to localStorage), modal state
- `creation-store` — Multi-phase creation wizard state machine (ephemeral, resets on navigation)
- `writing-store` — Real-time streaming content and chapter progress (ephemeral)

### Creation Flow (state machine in `src/app/create/page.tsx`)

Phase 0 (welcome) → Phase 1 Layer 1 (genre/protagonist/conflict, mandatory) → Layer 2 (world/perspective/tone/theme/audience/chapters, optional) → Layer 3 (AI-generated title selection) → Phase 2 (AI generates outline + character profiles + writing plan JSON, auto-triggers on entry) → Phase 3 (saves to IndexedDB, redirects to project page)

### Writing Engine (`src/components/writing/WritingDashboard.tsx`)

Serial chapter-by-chapter loop: reads outline plan → streams chapter via Claude → word count check (min 3000 Chinese chars via `src/lib/utils/wordcount.ts`) → auto-polish if under threshold → generate chapter summary → save to IndexedDB → next chapter. Phase 4 auto-validation runs after all chapters complete, retrying failed chapters up to 3 rounds.

### Key Types

`Project` and `WritingPlan` in `src/types/project.ts` are the core data models. `WritingPlan.chapters[]` tracks per-chapter status (pending/in_progress/completed/failed) with word counts and retry counts.

## ESLint Notes

`react-hooks/set-state-in-effect` is disabled. `@typescript-eslint/no-unused-vars` and `react-hooks/exhaustive-deps` are set to warn only. All hooks must be called at component top level (not inside conditional branches).

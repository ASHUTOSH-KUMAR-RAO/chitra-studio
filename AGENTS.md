<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Ask first

Ask before any database migration or destructive command, such as dropping or deleting data, removing files or branches, rewriting git history or force pushing.

## Data

All data is test data. No backwards compatibility is needed. Before every database migration, show the SQL and wait for approval before running it.

## Building blocks

When a prompt is big or vague, do not invent a solution. Pick the matching block below, load its skill or MCP first, then build. Ask only if nothing here fits.

| Need | Use | Load first | How we use it here |
| --- | --- | --- | --- |
| Research | Firecrawl | Firecrawl MCP | Web search, scraping, docs lookup. |
| Design | The existing design system | `shadcn` skill | Build the UI with shadcn (`components/ui`) and the tokens in `app/globals.css`. |
| Framework | Next.js 16 | `node_modules/next/dist/docs/` (see above) | App Router in `app/`, route handlers in `app/api/`, `proxy.ts` instead of middleware. |
| Auth | Better Auth | Official Better Auth docs | Config in `lib/auth.ts`. Check the session in every API route with `requireUser()` and scope data by `userId`. |
| Database and file storage | PostgreSQL, S3-compatible bucket | Drizzle and AWS SDK docs | Drizzle (`lib/db`, migrations in `drizzle/`): Docker locally, Neon in production. Private bucket through `lib/storage.ts` (`AWS_*` env): Cloudflare R2 in production. |
| Error reports | PostHog | Official PostHog docs | `lib/monitoring/`. Errors only; never send messages, prompts or user data. |
| Durability, background jobs, agent sessions | Trigger.dev | `trigger-*` skills (below) | Tasks in `src/trigger/`, triggered from route handlers with `tasks.trigger`. Anything slow, retried, scheduled, or long-lived goes in a task, not a request. |
| AI tooling, model providers | AI SDK | `ai-sdk` skill | `ai` v7 through AI Gateway on the user's own key (`withGateway` in `lib/byok/gateway.ts`, never a model string or a server key), called from inside Trigger.dev tasks. No provider SDKs. Models and prices live in `lib/catalog.ts`. |

<!-- TRIGGER.DEV SKILLS START -->
## Trigger.dev agent skills

This project has Trigger.dev agent skills installed in `.claude/skills/`. Before writing or changing Trigger.dev code (background tasks, scheduled tasks, realtime, or chat.agent AI agents), load the most relevant skill: `trigger-authoring-chat-agent`, `trigger-authoring-tasks`, `trigger-chat-agent-advanced`, `trigger-cost-savings`, `trigger-getting-started`, `trigger-realtime-and-frontend`.
<!-- TRIGGER.DEV SKILLS END -->

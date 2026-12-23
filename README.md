<div align="center">

<img src="docs/logo.svg" alt="Chitra Studio logo" width="104" height="104" />

# Chitra Studio

### An open-source alternative to Higgsfield

Direct a scene, make a portrait talk or turn a product photo into a video ad.

[![Open the design in Paper](https://img.shields.io/badge/Open_the_design_in_Paper-D2FF32?style=for-the-badge)](https://app.paper.design/file/01M9VETDNEHEXA82T2TWYDW69P/Pa3)
[![Watch the full tutorial on YouTube](https://img.shields.io/badge/Watch_the_full_tutorial-FF0000?style=for-the-badge&logo=youtube&logoColor=white)](https://youtu.be/GOfzciFuyzE)

**Tutorial sponsors**

[![Trigger.dev](https://img.shields.io/badge/Trigger.dev-121317?style=for-the-badge&labelColor=121317&color=41FF54)](https://cwa.run/trigger-3)
[![Greptile](https://img.shields.io/badge/Greptile-0B0B0B?style=for-the-badge)](https://cwa.run/greptile)
[![Firecrawl](https://img.shields.io/badge/Firecrawl-FF4C00?style=for-the-badge)](https://cwa.run/firecrawl)
[![Railway](https://img.shields.io/badge/Railway-0B0D0E?style=for-the-badge&logo=railway&logoColor=white)](https://cwa.run/railway)

<sub>I may earn referral rewards through the Railway link.</sub>

</div>

## 🎨 Follow along in Paper

This app was built with Claude Code, starting with the screens in [this Paper file](https://app.paper.design/file/01M9VETDNEHEXA82T2TWYDW69P/Pa3). This repo is the finished app. If you're building along with me, duplicate the file from **00 Start here** and copy the screens as you reach each chapter.

| In the tutorial | In Paper |
| --- | --- |
| [**03:09**](https://youtu.be/GOfzciFuyzE?t=189) · Design | **01** · Initial design |
| [**1:12:17**](https://youtu.be/GOfzciFuyzE?t=4337) · Adding studios | **02** · The big prompt → **03** · Studios & final updates |
| Whenever you need the images | **04** · Artwork |

## ✨ Features

- 🎬 **Cinema Studio** — Pick a genre, camera, lens and camera move for your shot.
- 🎙️ **Lipsync Studio** — Pair a portrait with speech to make a talking video.
- 📦 **Marketing Studio** — Upload a product photo and choose an ad format.
- 🎥 **Video editing** — Transfer motion from a reference clip or swap an object.
- 🖼️ **Image and audio generation** — Generate stills and voiceovers in the same workspace.

## 🧱 Built with

| Tool | How I used it |
| --- | --- |
| Next.js 16 and React 19 | The studio interface and API routes |
| AI SDK and AI Gateway | [Models and provider prices](lib/catalog.ts) for each generation |
| [Trigger.dev](https://cwa.run/trigger-3) | [Background jobs](src/trigger/) that keep running when you close the tab |
| [Better Auth](https://better-auth.com) | [Email and optional Google sign-in](lib/auth.ts) |
| [Railway](https://cwa.run/railway) | App hosting, [Postgres with Drizzle](lib/db/schema.ts) and [private media storage](lib/storage.ts) |
| [PostHog](https://posthog.com) | Optional [error reports](lib/monitoring/) from the web app and generation tasks |
| [Firecrawl](https://cwa.run/firecrawl) and [Greptile](https://cwa.run/greptile) | Research during development and pull request reviews |

## 🚀 Getting started

You need Node.js 22.12 or later, npm and Docker.

```sh
git clone https://github.com/ASHUTOSH-KUMAR-RAO/chitra-studio.git
cd chitra-studio
npm ci
```

### 1. Set up your services

- **File storage** — Create a private S3-compatible bucket, such as Cloudflare R2.
- **Trigger.dev** — Create a project and copy its project reference and development key.
- **AI Gateway** — Create a Vercel AI Gateway key. Generating media costs real money.
- **Google sign-in (optional)** — Create an OAuth client with the redirect URI `http://localhost:3000/api/auth/callback/google`.

### 2. Configure the environment

Copy [.env.example](.env.example) to `.env.local` and fill in your values. The database URLs already match the local database.

- `BETTER_AUTH_SECRET`: at least 32 random characters, for example from `openssl rand -base64 32`.
- `ALLOW_SIGNUP`: set to `true` to create your account, then set it back to `false`.
- R2: set `AWS_ENDPOINT_URL` to `https://<account-id>.r2.cloudflarestorage.com` and `AWS_DEFAULT_REGION` to `auto`.

### 3. Start the database, app and worker

```sh
docker compose up -d --wait
npm run db:migrate
npm run dev
```

In a second terminal, start the Trigger.dev worker from the same directory.

```sh
npx trigger.dev@4.9.3 dev --env-file .env.local
```

Open [localhost:3000](http://localhost:3000) and sign up.

### Checks

The tests need the local database, and only ever use `chitra_test`. Migrate it once before the first run.

```sh
DATABASE_URL=postgresql://chitra:chitra_local_only@127.0.0.1:5440/chitra_test npm run db:migrate
npm run typecheck
npm run lint
npm test
npm run build
```

In PowerShell, set the variable first with `$env:DATABASE_URL = "..."`, then remove it with `Remove-Item Env:DATABASE_URL`.

## 🚢 Deployment

- **Database:** create a Neon database with PostgreSQL 17, the same major version as local development. Set `DATABASE_URL` and run `npm run db:migrate` against it.
- **Web app:** set the variables from `.env.example` on your host, with your public address in `BETTER_AUTH_URL` and the production Trigger.dev key.
- **Worker:** run `npx trigger.dev@4.9.3 deploy` with `TRIGGER_PROJECT_REF` set. In Trigger.dev, set `DATABASE_URL`, the `AWS_*` variables, `AI_GATEWAY_API_KEY` and, if used, the PostHog variables.
- **Error reports (optional):** set `NEXT_PUBLIC_POSTHOG_KEY` and `NEXT_PUBLIC_POSTHOG_HOST`. In your PostHog project, turn on "Discard client IP data". Error messages are never sent.

## ⚠️ Before launch

- **Client IP for rate limits.** Limits are counted per IP from the `x-forwarded-for` header, which a client can fake. Run the app behind a reverse proxy that overwrites it.
- **No email verification.** Anyone can sign up with any email address while sign-up is open.
- **No password reset.** A user who forgets their password cannot get back in.
- **No limit on generations.** Every signed-in user spends your AI Gateway credit.
- **Large uploads.** Files up to 100 MB pass through the web server. Hosts with a small request limit, such as Vercel (4.5 MB), will reject them.

## 📄 License

[MIT](LICENSE) © 2026 Antonio Erdeljac

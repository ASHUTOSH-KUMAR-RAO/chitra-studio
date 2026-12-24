<div align="center">

<img src="docs/logo.svg" alt="Chitra Studio logo" width="104" height="104" />

# Chitra Studio

A free, open-source, self-hostable app for AI video, image and voice generation.

[![CI](https://github.com/ASHUTOSH-KUMAR-RAO/chitra-studio/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/ASHUTOSH-KUMAR-RAO/chitra-studio/actions/workflows/ci.yml)

</div>

> **Status:** in active development. Not ready for production. Sign-in, data access and API key handling have automated tests. Generation has not yet been tested end to end with real provider keys in this version.

**Costs:** the app is free. AI generation, file storage and hosting are not. Each user adds their own [Vercel AI Gateway](https://vercel.com/ai-gateway) key and pays for their own generations; there is no shared key. Whoever runs the app pays for storage, background jobs and hosting. The app shows an estimated provider cost in US dollars next to the Generate button. The estimate is not a bill.

## Features

- **Explore:** one page that leads to every tool, with example prompts.
- **Create video** from a prompt or a start image, with camera presets.
- **Edit video** by transferring motion from a clip or swapping an object.
- **Images:** generate new ones, or edit with reference images.
- **Voiceovers** from a script.
- **Cinema Studio:** choose a genre, camera, lens and camera move.
- **Lipsync Studio:** turn a portrait and a line of text into a talking video.
- **Marketing Studio:** turn product photos into a video ad.
- **Accounts:** email and password, with optional Google sign-in. Sign-up is off by default.
- **Private libraries:** each user sees only their own files and results.
- **Light and dark themes,** and a Settings page for your name and theme.
- **Your own AI key:** add, test, replace and remove it in Settings. It is stored encrypted.

## Tech stack

| Part | Tool |
| --- | --- |
| Web app | [Next.js](https://nextjs.org), [React](https://react.dev), [TypeScript](https://www.typescriptlang.org) |
| Styling | [Tailwind CSS](https://tailwindcss.com), [shadcn/ui](https://ui.shadcn.com) |
| Sign-in | [Better Auth](https://better-auth.com) |
| Database | [PostgreSQL](https://www.postgresql.org), [Drizzle ORM](https://orm.drizzle.team) |
| File storage | Any S3-compatible bucket, such as [Cloudflare R2](https://developers.cloudflare.com/r2/) |
| Background jobs | [Trigger.dev](https://trigger.dev) |
| AI models | [AI SDK](https://ai-sdk.dev) and [Vercel AI Gateway](https://vercel.com/ai-gateway) |
| Error reports (optional) | [PostHog](https://posthog.com) |
| Tests | [Vitest](https://vitest.dev) |

## How it works

```mermaid
flowchart LR
  Browser --> App[Next.js app]
  App --> DB[(PostgreSQL)]
  App --> Bucket[(File storage)]
  App --> Jobs[Trigger.dev worker]
  Jobs --> Gateway[AI Gateway]
  Jobs --> Bucket
  Jobs --> DB
  Jobs -. live progress .-> Browser
```

The app checks your session and saves the request. A background job calls the AI model and stores the result. You can close the tab while it runs.

## Quick start

### Prerequisites

- [Node.js](https://nodejs.org) 22.12 or later, with npm
- [Docker](https://www.docker.com), for the local database
- For generation: a private S3-compatible bucket, a [Trigger.dev](https://trigger.dev) project, a master key (below), and an [AI Gateway key](https://vercel.com/docs/ai-gateway/authentication-and-byok/api-keys) for each user, added in Settings

You can sign up and browse the app without the generation services.

### 1. Install

```sh
git clone https://github.com/ASHUTOSH-KUMAR-RAO/chitra-studio.git
cd chitra-studio
npm ci
```

### 2. Configure

```sh
cp .env.example .env.local
```

Create a secret for `BETTER_AUTH_SECRET`:

```sh
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Put it in `.env.local`. Create `BYOK_MASTER_KEYS` as described in [The master key](#the-master-key). Add your storage and Trigger.dev values if you have them.

### 3. Start the database and the app

```sh
docker compose up -d --wait
npm run db:migrate
npm run dev
```

The database listens on `127.0.0.1:5440`.

### 4. Create the first account

1. Set `ALLOW_SIGNUP=true` in `.env.local`.
2. Restart `npm run dev`.
3. Open [http://localhost:3000/sign-up](http://localhost:3000/sign-up) and create your account.
4. Set `ALLOW_SIGNUP=false` and restart again. Your account can still sign in.

### 5. Start the worker

Generation needs the worker. Run it in a second terminal.

```sh
npx trigger.dev@4.9.3 login
npx trigger.dev@4.9.3 dev --env-file .env.local
```

## Environment variables

| Variable | Needed | What it is |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `TEST_DATABASE_URL` | No | Test database, read from your shell only |
| `BETTER_AUTH_SECRET` | Yes | At least 32 random characters |
| `BETTER_AUTH_URL` | Yes | The public address of the app |
| `ALLOW_SIGNUP` | No | New accounts are allowed only when `true` |
| `GOOGLE_CLIENT_ID` | No | Google sign-in. Set both or neither |
| `GOOGLE_CLIENT_SECRET` | No | Google sign-in |
| `AWS_ENDPOINT_URL` | For generation | Address of the S3-compatible service |
| `AWS_DEFAULT_REGION` | No | Defaults to `auto` |
| `AWS_S3_BUCKET_NAME` | For generation | Bucket name |
| `AWS_ACCESS_KEY_ID` | For generation | Bucket access key |
| `AWS_SECRET_ACCESS_KEY` | For generation | Bucket secret key |
| `TRIGGER_PROJECT_REF` | For the worker | Trigger.dev project reference (`proj_...`) |
| `TRIGGER_SECRET_KEY` | For generation | Trigger.dev secret key |
| `BYOK_MASTER_KEYS` | For generation | Encrypts users' API keys. See [The master key](#the-master-key) |
| `NEXT_PUBLIC_POSTHOG_KEY` | No | PostHog project key. Empty means nothing is sent |
| `NEXT_PUBLIC_POSTHOG_HOST` | No | PostHog address |
| `NEXT_PUBLIC_MEDIA_BASE_URL` | No | Base address of the landing page's video clips, such as a public bucket URL. Empty serves them from `media-local/`. Set it before you build |

For Google sign-in, add the redirect URI `http://localhost:3000/api/auth/callback/google` to your [Google OAuth client](https://console.cloud.google.com/apis/credentials).

## The master key

Each user's AI Gateway key is encrypted with AES-256-GCM before it reaches the database. The master key that does this is read from `BYOK_MASTER_KEYS`, by both the web app and the worker.

**The person who runs the app can technically read saved keys.** Anyone who has both the database and the master key can decrypt them. Tell your users, and suggest they give their key a budget and an expiry date.

**Create it** with this command, and put the whole line it prints after `BYOK_MASTER_KEYS=`:

```sh
node -e "console.log('1:'+require('crypto').randomBytes(32).toString('base64'))"
```

The number is the key's version. Without a master key, or with a weak one, the app refuses to save API keys or start generations.

**Back it up** in a password manager or secret store, apart from your database backups. Use a different master key for each environment. If it is lost, no saved API key can be read, and every user has to add theirs again.

**Rotate it** by adding a new version in front of the old one:

1. Set `BYOK_MASTER_KEYS=2:<new>,1:<old>` on the web server and in Trigger.dev, then restart and redeploy both.
2. New keys are sealed with version 2. An older row moves to version 2 the next time it is used or tested.
3. Count what is left: `SELECT count(*) FROM api_keys WHERE key_version <> 2;`
4. Remove `1:<old>` once the count is 0. To retire it sooner, delete the remaining rows; those users add their key again.

If the master key may have leaked, rotating is not enough: whoever has it and a copy of the database can read the keys in that copy. Ask users to delete their keys on Vercel and create new ones.

## Running tests

The tests use only the local `chitra_test` database. Migrate it first, and again after new migrations.

```sh
docker compose up -d --wait
DATABASE_URL=postgresql://chitra:chitra_local_only@127.0.0.1:5440/chitra_test npm run db:migrate
npm test
```

In PowerShell:

```powershell
$env:DATABASE_URL = "postgresql://chitra:chitra_local_only@127.0.0.1:5440/chitra_test"
npm run db:migrate
Remove-Item Env:DATABASE_URL
npm test
```

Other checks:

```sh
npm run typecheck
npm run lint
npm run build
```

## Deployment

The web app and the worker are deployed separately.

1. **Database:** create a [Neon](https://neon.com) database with PostgreSQL 17. Run `npm run db:migrate` with its `DATABASE_URL`.
2. **Storage:** create a private [R2](https://developers.cloudflare.com/r2/) bucket. Set `AWS_ENDPOINT_URL` to `https://<account-id>.r2.cloudflarestorage.com`.
3. **Web app:** set the environment variables on your host. Use your public address in `BETTER_AUTH_URL` and the production Trigger.dev key. Run `npm run build`, then `npm run start`.
4. **Worker:** set `TRIGGER_PROJECT_REF`, then run `npx trigger.dev@4.9.3 deploy`. In Trigger.dev, set `DATABASE_URL`, the `AWS_*` variables, `BYOK_MASTER_KEYS` (the same value as the web app) and any PostHog variables. Set no `AI_GATEWAY_API_KEY` anywhere.
5. **Error reports (optional):** set the PostHog variables. In PostHog, turn on "Discard client IP data". Error messages are never sent.

## Before launch

- **Client IP for rate limits.** Sign-in limits use the `x-forwarded-for` header, which a client can fake. Run the app behind a reverse proxy that overwrites it.
- **No email verification.** Anyone can sign up with any email address while sign-up is open.
- **No password reset.** A user who forgets their password cannot get back in.
- **No limit on generations.** A signed-in user can start as many as their own AI Gateway credit allows, and each one uses your worker, storage and hosting.
- **Saved API keys are readable by you.** See [The master key](#the-master-key). There is no separate key management service.
- **Real generation with a user's key is untested.** The tests stand in for AI Gateway and never make a paid call. Try one of each kind before you launch.
- **Large uploads.** Files up to 100 MB pass through the web server. Some hosts have a much smaller request limit and will reject them.

## Roadmap

These are planned. They do not work yet.

1. Security work and launch.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Open an issue before a large change. Run the tests and other checks before a pull request. Show the SQL for any new database migration. Never commit `.env.local` or real keys.

## Security

See [SECURITY.md](SECURITY.md). Do not report security problems in a public issue. Use **Report a vulnerability** on the repository's [Security tab](https://github.com/ASHUTOSH-KUMAR-RAO/chitra-studio/security).

## Licence

Built and maintained by Ashutosh Kumar Rao. Released under the MIT License. See [LICENSE](LICENSE) for all copyright notices.

The MIT licence covers the code. It does not cover the stock photos and clips on the landing page, the sign-in screens and inside the app: see [MEDIA-CREDITS.md](MEDIA-CREDITS.md).

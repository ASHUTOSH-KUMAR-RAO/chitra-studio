# Contributing

Open an issue before a large change. By taking part you agree to the [Code of Conduct](CODE_OF_CONDUCT.md). Report security problems privately: see [SECURITY.md](SECURITY.md).

## Local setup

You need Node.js 22.12 or later with npm, and Docker.

```sh
git clone https://github.com/ASHUTOSH-KUMAR-RAO/chitra-studio.git
cd chitra-studio
npm ci
cp .env.example .env.local
docker compose up -d --wait
npm run db:migrate
npm run dev
```

The [README](README.md#quick-start) explains the environment variables, the first account and the background worker. Never commit `.env.local` or real keys.

## Branch names

Branch from an up-to-date `main`. Use a short prefix and a few words:

- `feat/` for a new feature
- `fix/` for a bug fix
- `docs/` for documentation
- `chore/` for tooling, dependencies and CI

## Commit style

One change per commit. Start with the type, then say what changed: `feat: add a Settings screen`. Types: `feat`, `fix`, `docs`, `chore`, `refactor`, `test`.

## Checks

The tests empty their tables, so they only run on the local `chitra_test` database. Migrate it before the first run, and again after new migrations.

```sh
docker compose up -d --wait
DATABASE_URL=postgresql://chitra:chitra_local_only@127.0.0.1:5440/chitra_test npm run db:migrate
npm run lint
npm run typecheck
npm test
npm run build
```

In PowerShell, set the variable like this for the migration:

```powershell
$env:DATABASE_URL = "postgresql://chitra:chitra_local_only@127.0.0.1:5440/chitra_test"
npm run db:migrate
Remove-Item Env:DATABASE_URL
```

## Database changes

After editing `lib/db/schema.ts`, run `npm run db:generate` and commit the new files in `drizzle/`. Put the SQL in your pull request.

## Open a pull request

1. Push your branch to your fork.
2. Open a pull request into `main` and fill in the template.
3. The `ci` check must pass. It runs the checks above. A pull request that changes only Markdown files skips them.

import { randomBytes } from "node:crypto"
import { vi } from "vitest"

import { assertTestDatabase } from "./database-guard"

// No .env file is read, so no real key or database can reach a test.
const url =
  process.env.TEST_DATABASE_URL ??
  "postgresql://chitra:chitra_local_only@127.0.0.1:5440/chitra_test"
assertTestDatabase(url)

process.env.DATABASE_URL = url
process.env.BETTER_AUTH_SECRET = randomBytes(32).toString("base64")
process.env.BETTER_AUTH_URL = "http://localhost:3000"
process.env.ALLOW_SIGNUP = "true"
process.env.BYOK_MASTER_KEYS = `1:${randomBytes(32).toString("base64")}`
delete process.env.AI_GATEWAY_API_KEY
delete process.env.VERCEL_OIDC_TOKEN
delete process.env.GOOGLE_CLIENT_ID
delete process.env.NEXT_PUBLIC_POSTHOG_KEY
delete process.env.GOOGLE_CLIENT_SECRET

vi.mock("@trigger.dev/sdk", () => ({
  auth: { createPublicToken: vi.fn(async () => "run-token") },
  idempotencyKeys: { create: vi.fn(async () => "key") },
  runs: {
    cancel: vi.fn(),
    retrieve: vi.fn(async () => ({ isCompleted: false })),
  },
  tasks: { trigger: vi.fn(async () => ({ id: "run_new" })) },
}))

vi.mock("@/lib/storage", async (original) => ({
  ...(await original<typeof import("@/lib/storage")>()),
  deleteObject: vi.fn(),
  listObjects: vi.fn(async () => []),
  putObject: vi.fn(),
  signUrl: vi.fn(async (key: string) => `https://bucket.test/${key}`),
}))

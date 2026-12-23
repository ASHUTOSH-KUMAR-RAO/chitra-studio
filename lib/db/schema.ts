import {
  bigint,
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core"

import type { GenerationKind, GenerationSettings } from "@/lib/generation"

/** One stored result of a generation: where it lives in the bucket. */
export type StoredOutput = { key: string; contentType: string }

// Better Auth tables, as written by `npx auth generate`.

export const user = pgTable("user", {
  id: text().primaryKey(),
  name: text().notNull(),
  email: text().notNull().unique(),
  emailVerified: boolean().notNull().default(false),
  image: text(),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
})

export const session = pgTable(
  "session",
  {
    id: text().primaryKey(),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
    token: text().notNull().unique(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    ipAddress: text(),
    userAgent: text(),
    userId: text()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [index("session_user_id_idx").on(table.userId)]
)

export const account = pgTable(
  "account",
  {
    id: text().primaryKey(),
    accountId: text().notNull(),
    providerId: text().notNull(),
    userId: text()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text(),
    refreshToken: text(),
    idToken: text(),
    accessTokenExpiresAt: timestamp({ withTimezone: true }),
    refreshTokenExpiresAt: timestamp({ withTimezone: true }),
    scope: text(),
    password: text(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("account_user_id_idx").on(table.userId)]
)

export const verification = pgTable(
  "verification",
  {
    id: text().primaryKey(),
    identifier: text().notNull(),
    value: text().notNull(),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("verification_identifier_idx").on(table.identifier)]
)

export const rateLimit = pgTable("rate_limit", {
  id: text().primaryKey(),
  key: text().notNull().unique(),
  count: integer().notNull(),
  lastRequest: bigint({ mode: "number" }).notNull(),
})

/**
 * A user's own AI Gateway key, encrypted with a master key from the
 * environment. See `lib/byok`.
 */
export const apiKeys = pgTable("api_keys", {
  /** The primary key, so a user has one key at most. */
  userId: text()
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  /** New for every key saved, so a job can name the key it started with. */
  keyId: uuid().notNull(),
  ciphertext: text().notNull(),
  iv: text().notNull(),
  authTag: text().notNull(),
  /** Which master key sealed it. */
  keyVersion: integer().notNull(),
  last4: text().notNull(),
  addedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
})

/** One generation a user asked for, from request to stored files. */
export const generations = pgTable(
  "generations",
  {
    id: uuid().primaryKey().defaultRandom(),
    /** The user who owns it. */
    userId: text()
      .notNull()
      .references(() => user.id),
    kind: text().$type<GenerationKind>().notNull(),
    /** Everything the member chose, as validated by `parseGenerationSettings`. */
    settings: jsonb().$type<GenerationSettings>().notNull(),
    /** The API key it started with: `api_keys.key_id`. Empty on old rows. */
    keyId: uuid(),
    /** The Trigger.dev run doing the work. */
    runId: text(),
    status: text()
      .$type<"pending" | "completed" | "error">()
      .notNull()
      .default("pending"),
    outputs: jsonb().$type<StoredOutput[]>().notNull().default([]),
    error: text(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    completedAt: timestamp({ withTimezone: true }),
  },
  (table) => [
    index("generations_user_kind_created_idx").on(
      table.userId,
      table.kind,
      table.createdAt
    ),
  ]
)

export type GenerationRow = typeof generations.$inferSelect

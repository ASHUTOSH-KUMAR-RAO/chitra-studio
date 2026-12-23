import { defineConfig } from "@trigger.dev/sdk";

export default defineConfig({
  // Read from .env.local by `trigger dev`, and from the shell or .env files on deploy.
  project: process.env.TRIGGER_PROJECT_REF!,
  dirs: ["./src/trigger"],
  // Max compute time per run, in seconds.
  maxDuration: 3600,
  retries: {
    enabledInDev: false,
    default: {
      maxAttempts: 3,
      minTimeoutInMs: 1000,
      maxTimeoutInMs: 10000,
      factor: 2,
      randomize: true,
    },
  },
});

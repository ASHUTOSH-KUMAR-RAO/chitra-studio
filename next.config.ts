import type { NextConfig } from "next";

import { MAX_UPLOAD_BODY_BYTES } from "./lib/upload-limits";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // Reference clips go up to 100 MB; the default cuts bodies off at 10 MB.
    // proxy.ts holds every other route to 1 MB.
    proxyClientMaxBodySize: MAX_UPLOAD_BODY_BYTES,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

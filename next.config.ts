import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Jangan membuat berkas AGENTS.md saat `npm run dev`.
  agentRules: false,
  experimental: { agentUpgrade: false },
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

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Don't regenerate AGENTS.md / CLAUDE.md on every dev run — this project
  // documents itself in README.md, and the generated files only dirty git status.
  agentRules: false,

  // better-sqlite3 is a native module; keep it out of the bundler.
  serverExternalPackages: ["better-sqlite3"],

  // The dev-mode overlay sits bottom-left, directly over the sidebar's
  // Settings / Sign out controls. This app is used in dev, so turn it off.
  devIndicators: false,

  experimental: {
    serverActions: {
      // Behind a forwarding proxy the browser's `origin` is the public hostname
      // while the app still sees localhost, and Next.js aborts the Server Action
      // on that mismatch. Every mutation here is a Server Action — including
      // sign-in — so without these the app is unusable when port-forwarded.
      allowedOrigins: [
        "localhost:3000",
        "*.app.github.dev", // GitHub Codespaces
        "*.gitpod.io",
      ],
    },
  },
};

export default nextConfig;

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
};

export default nextConfig;

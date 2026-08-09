import type { Config } from "drizzle-kit";

export default {
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "sqlite",
  dbCredentials: { url: process.env.ASCEND_DB_PATH ?? "./data/ascend.db" },
} satisfies Config;

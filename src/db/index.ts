import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";

import * as schema from "./schema";

const DB_PATH = process.env.ASCEND_DB_PATH ?? path.join(process.cwd(), "data", "ascend.db");
const MIGRATIONS = path.join(process.cwd(), "drizzle");

declare global {
  // eslint-disable-next-line no-var
  var __ascendDb: ReturnType<typeof create> | undefined;
}

function create() {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const sqlite = new Database(DB_PATH);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");
  const db = drizzle(sqlite, { schema });
  if (fs.existsSync(MIGRATIONS)) {
    migrate(db, { migrationsFolder: MIGRATIONS });
  }
  return db;
}

/** Single connection reused across dev hot reloads. */
export const db = globalThis.__ascendDb ?? create();
if (process.env.NODE_ENV !== "production") globalThis.__ascendDb = db;

export { schema };
export * from "./schema";

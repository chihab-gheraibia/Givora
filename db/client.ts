import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

/** Lazily created so `next build` and offline tooling never need a database. */
function createClient() {
  const sql = postgres(process.env.DATABASE_URL!, { max: 1, prepare: false });
  return drizzle(sql, { schema });
}

type Db = ReturnType<typeof createClient>;
let database: Db | undefined;

export function hasDatabase() {
  return Boolean(process.env.DATABASE_URL);
}

export function getDb(): Db {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not configured — see .env.example");
  }

  if (!database) database = createClient();
  return database;
}

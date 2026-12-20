import "./envConfig";
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./db/schema.ts",
  out: "./drizzle",
  dbCredentials: {
    // `generate` works offline; `migrate` and `studio` need a real URL.
    url: process.env.DATABASE_URL ?? "postgres://givora:givora@localhost:5432/givora",
  },
  strict: true,
  verbose: true,
});

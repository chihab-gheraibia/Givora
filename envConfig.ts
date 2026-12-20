import { loadEnvConfig } from "@next/env";

// Next.js loads .env* for the app; Drizzle Kit runs outside that runtime.
loadEnvConfig(process.cwd());

import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  // Safe fallback to avoid build time crashes if env is missing
  console.warn("DATABASE_URL environment variable is not defined");
}

const isLocal =
  connectionString?.includes("localhost") ||
  connectionString?.includes("127.0.0.1");

const pool = new Pool({
  connectionString: connectionString || "",
  max: 10, // Maintain a lean pool size for 2GB VPS
  ssl: isLocal ? false : { rejectUnauthorized: false },
});

export const db = drizzle(pool, { schema });

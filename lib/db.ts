import { neon } from "@neondatabase/serverless";

export const sql = neon(process.env.DATABASE_URL!);

let ready: Promise<void> | null = null;

/** Creates the tables on first use, so there's no separate migration step. */
export function ensureSchema() {
    ready ??= (async () => {
        await sql`CREATE TABLE IF NOT EXISTS guests (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`;
        await sql`CREATE UNIQUE INDEX IF NOT EXISTS guests_name_ci ON guests (lower(name))`;
        await sql`CREATE TABLE IF NOT EXISTS mutual_pairs (
      a INT NOT NULL REFERENCES guests(id) ON DELETE CASCADE,
      b INT NOT NULL REFERENCES guests(id) ON DELETE CASCADE,
      PRIMARY KEY (a, b)
    )`;
        await sql`CREATE TABLE IF NOT EXISTS assignments (
      position INT PRIMARY KEY,
      giver_id INT NOT NULL UNIQUE REFERENCES guests(id) ON DELETE CASCADE,
      receiver_id INT NOT NULL UNIQUE REFERENCES guests(id) ON DELETE CASCADE
    )`;
        await sql`CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    )`;
    })().catch((e) => {
        ready = null;
        throw e;
    });
    return ready;
}
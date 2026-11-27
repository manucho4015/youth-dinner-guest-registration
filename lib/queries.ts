import { sql, ensureSchema } from "./db";

export type Guest = { id: number; name: string };
export type MutualPair = { a: number; b: number; aName: string; bName: string };
export type RevealPair = { giver: string; receiver: string; mutual: boolean };

export async function getGuests(): Promise<Guest[]> {
    await ensureSchema();
    return (await sql`SELECT id, name FROM guests ORDER BY created_at`) as Guest[];
}

export async function getMutualPairs(): Promise<MutualPair[]> {
    await ensureSchema();
    return (await sql`
    SELECT m.a, m.b, ga.name AS "aName", gb.name AS "bName"
    FROM mutual_pairs m
    JOIN guests ga ON ga.id = m.a
    JOIN guests gb ON gb.id = m.b
    ORDER BY ga.name
  `) as MutualPair[];
}

export async function getAssignmentCount(): Promise<number> {
    await ensureSchema();
    const rows = await sql`SELECT count(*)::int AS n FROM assignments`;
    return rows[0].n as number;
}

/** Number of reveal stages: a mutual pair (A <-> B) counts once, not twice. */
export async function getRevealTotal(): Promise<number> {
    await ensureSchema();
    const rows = await sql`
    SELECT count(*)::int AS n
    FROM assignments a
    WHERE a.giver_id < a.receiver_id
       OR NOT EXISTS (
         SELECT 1 FROM assignments r
         WHERE r.giver_id = a.receiver_id AND r.receiver_id = a.giver_id
       )
  `;
    return rows[0].n as number;
}

export async function getRevealIndex(): Promise<number> {
    await ensureSchema();
    const rows = await sql`SELECT value FROM settings WHERE key = 'reveal_index'`;
    return rows[0] ? Number(rows[0].value) : 0;
}

/** Only ever returns ONE stage, so the full draw never reaches a guest's browser. */
export async function getPairAt(stage: number): Promise<RevealPair | null> {
    await ensureSchema();
    const rows = await sql`
    WITH flagged AS (
      SELECT a.position, a.giver_id, a.receiver_id,
        EXISTS (
          SELECT 1 FROM assignments r
          WHERE r.giver_id = a.receiver_id AND r.receiver_id = a.giver_id
        ) AS mutual
      FROM assignments a
    ), shown AS (
      SELECT *, ROW_NUMBER() OVER (ORDER BY position) AS n
      FROM flagged
      WHERE NOT mutual OR giver_id < receiver_id
    )
    SELECT s.mutual, g.name AS giver, r.name AS receiver
    FROM shown s
    JOIN guests g ON g.id = s.giver_id
    JOIN guests r ON r.id = s.receiver_id
    WHERE s.n = ${stage}
  `;
    return (rows[0] as RevealPair) ?? null;
}
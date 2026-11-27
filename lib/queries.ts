import { sql, ensureSchema } from "./db";

export type Guest = { id: number; name: string };
export type MutualPair = { a: number; b: number; aName: string; bName: string };
export type RevealPair = { giver: string; receiver: string };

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

export async function getRevealIndex(): Promise<number> {
    await ensureSchema();
    const rows = await sql`SELECT value FROM settings WHERE key = 'reveal_index'`;
    return rows[0] ? Number(rows[0].value) : 0;
}

/** Only ever returns ONE pair, so the full draw never reaches a guest's browser. */
export async function getPairAt(position: number): Promise<RevealPair | null> {
    await ensureSchema();
    const rows = await sql`
    SELECT g.name AS giver, r.name AS receiver
    FROM assignments a
    JOIN guests g ON g.id = a.giver_id
    JOIN guests r ON r.id = a.receiver_id
    WHERE a.position = ${position}
  `;
    return (rows[0] as RevealPair) ?? null;
}
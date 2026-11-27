"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { sql, ensureSchema } from "@/lib/db";
import { isAdmin, loginAdmin } from "@/lib/auth";
import { buildAssignments } from "@/lib/sattolo";
import {
    getAssignmentCount,
    getRevealTotal,
    getGuests,
    getMutualPairs,
    getRevealIndex,
} from "@/lib/queries";

export type FormState = { ok: boolean; message: string } | null;

async function requireAdmin() {
    if (!(await isAdmin())) throw new Error("Unauthorized");
}

/* ---------- public ---------- */

export async function registerGuest(_: FormState, formData: FormData): Promise<FormState> {
    const name = String(formData.get("name") ?? "").replace(/\s+/g, " ").trim();
    if (name.length < 2 || name.length > 60) {
        return { ok: false, message: "Enter your name (2–60 characters)." };
    }
    await ensureSchema();
    if ((await getAssignmentCount()) > 0) {
        return { ok: false, message: "Registration is closed. The names have already been drawn." };
    }
    try {
        await sql`INSERT INTO guests (name) VALUES (${name})`;
    } catch (e) {
        if ((e as { code?: string }).code === "23505") {
            return { ok: false, message: `${name} is already on the list.` };
        }
        throw e;
    }
    revalidatePath("/admin");
    return { ok: true, message: `You're on the list, ${name}! 🎄` };
}

/* ---------- admin ---------- */

export async function adminLogin(_: FormState, formData: FormData): Promise<FormState> {
    const ok = await loginAdmin(String(formData.get("password") ?? ""));
    if (!ok) return { ok: false, message: "Wrong password. Try again." };
    redirect("/admin");
}

export async function removeGuest(formData: FormData) {
    await requireAdmin();
    await ensureSchema();
    if ((await getAssignmentCount()) > 0) return; // reset the draw first
    await sql`DELETE FROM guests WHERE id = ${Number(formData.get("id"))}`;
    revalidatePath("/admin");
}

export async function addMutualPair(_: FormState, formData: FormData): Promise<FormState> {
    await requireAdmin();
    await ensureSchema();
    const a = Number(formData.get("a"));
    const b = Number(formData.get("b"));
    if (!a || !b) return { ok: false, message: "Pick two people." };
    if (a === b) return { ok: false, message: "Pick two different people." };
    const taken = await sql`
    SELECT 1 FROM mutual_pairs WHERE a IN (${a}, ${b}) OR b IN (${a}, ${b})
  `;
    if (taken.length) return { ok: false, message: "One of them is already in a mutual pair." };
    await sql`INSERT INTO mutual_pairs (a, b) VALUES (${a}, ${b})`;
    revalidatePath("/admin");
    return { ok: true, message: "Pair added." };
}

export async function removeMutualPair(formData: FormData) {
    await requireAdmin();
    await ensureSchema();
    await sql`
    DELETE FROM mutual_pairs
    WHERE a = ${Number(formData.get("a"))} AND b = ${Number(formData.get("b"))}
  `;
    revalidatePath("/admin");
}

export async function generateAssignments(): Promise<FormState> {
    await requireAdmin();
    const [guests, pairs] = await Promise.all([getGuests(), getMutualPairs()]);
    if (guests.length < 2) return { ok: false, message: "You need at least 2 guests." };

    let result;
    try {
        result = buildAssignments(
            guests.map((g) => g.id),
            pairs.map((p): [number, number] => [p.a, p.b]),
        );
    } catch (e) {
        return { ok: false, message: (e as Error).message };
    }

    await sql.transaction([
        sql`DELETE FROM assignments`,
        ...result.map(
            (p, i) =>
                sql`INSERT INTO assignments (position, giver_id, receiver_id) VALUES (${i + 1}, ${p.giver}, ${p.receiver})`,
        ),
        sql`INSERT INTO settings (key, value) VALUES ('reveal_index', '0')
        ON CONFLICT (key) DO UPDATE SET value = '0'`,
    ]);

    revalidatePath("/admin");
    revalidatePath("/reveal");
    return { ok: true, message: `Names drawn for ${guests.length} guests! 🎁` };
}

export async function resetAssignments() {
    await requireAdmin();
    await ensureSchema();
    await sql.transaction([
        sql`DELETE FROM assignments`,
        sql`INSERT INTO settings (key, value) VALUES ('reveal_index', '0')
        ON CONFLICT (key) DO UPDATE SET value = '0'`,
    ]);
    revalidatePath("/admin");
    revalidatePath("/reveal");
}

export async function resetEverything() {
    await requireAdmin();
    await ensureSchema();
    await sql.transaction([
        sql`DELETE FROM assignments`,
        sql`DELETE FROM mutual_pairs`,
        sql`DELETE FROM guests`,
        sql`INSERT INTO settings (key, value) VALUES ('reveal_index', '0')
        ON CONFLICT (key) DO UPDATE SET value = '0'`,
    ]);
    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath("/reveal");
}

export async function stepReveal(delta: 1 | -1) {
    await requireAdmin();
    const [total, current] = await Promise.all([getRevealTotal(), getRevealIndex()]);
    const next = Math.min(total, Math.max(0, current + delta));
    await sql`INSERT INTO settings (key, value) VALUES ('reveal_index', ${String(next)})
            ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`;
    revalidatePath("/reveal");
}
import { randomInt } from "node:crypto";

/**
 * Sattolo's algorithm: a permutation of 0..n-1 that is ONE single cycle,
 * so nobody maps to themselves and the chain visits everyone once.
 * (It's Fisher–Yates, except j is picked from [0, i) instead of [0, i].)
 */
export function sattoloPermutation(n: number): number[] {
    const p = Array.from({ length: n }, (_, i) => i);
    for (let i = n - 1; i > 0; i--) {
        const j = randomInt(i); // 0 <= j < i, never i
        [p[i], p[j]] = [p[j], p[i]];
    }
    return p;
}

/** Plain Fisher–Yates, used for the reveal order. */
export function shuffle<T>(items: T[]): T[] {
    const a = [...items];
    for (let i = a.length - 1; i > 0; i--) {
        const j = randomInt(i + 1);
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

export type Pair = { giver: number; receiver: number };

/**
 * Admin-picked mutual pairs (A <-> B) are fixed 2-cycles. A 2-cycle can't live
 * inside Sattolo's single big cycle, so everyone NOT in a mutual pair is drawn
 * with Sattolo, and the two groups are combined.
 */
export function buildAssignments(
    guestIds: number[],
    mutual: [number, number][],
): Pair[] {
    const locked = new Set(mutual.flat());
    const free = guestIds.filter((id) => !locked.has(id));

    if (free.length === 1) {
        throw new Error(
            "Only one guest is outside the mutual pairs, so they would have to gift themselves. Add one more guest or remove a mutual pair.",
        );
    }

    const pairs: Pair[] = [];
    for (const [a, b] of mutual) {
        pairs.push({ giver: a, receiver: b }, { giver: b, receiver: a });
    }

    if (free.length >= 2) {
        const p = sattoloPermutation(free.length);
        free.forEach((giver, i) => pairs.push({ giver, receiver: free[p[i]] }));
    }

    return shuffle(pairs); // random reveal order
}
import { Suspense } from "react";
import Hero from "@/components/Hero";
import AdminLogin from "@/components/AdminLogin";
import GuestList from "@/components/admin/GuestList";
import MutualPairs from "@/components/admin/MutualPairs";
import GeneratePanel from "@/components/admin/GeneratePanel";
import ResetEverything from "@/components/admin/ResetEverything";
import { isAdmin } from "@/lib/auth";
import { getAssignmentCount, getGuests, getMutualPairs } from "@/lib/queries";

async function AdminContent() {
    if (!(await isAdmin())) {
        return (
            <section className="mx-auto max-w-sm px-6 py-10">
                <AdminLogin />
            </section>
        );
    }

    const [guests, pairs, assignmentCount] = await Promise.all([
        getGuests(),
        getMutualPairs(),
        getAssignmentCount(),
    ]);
    const inPair = new Set(pairs.flatMap((p) => [p.a, p.b]));
    const available = guests.filter((g) => !inPair.has(g.id));
    const drawn = assignmentCount > 0;

    return (
        <div className="mx-auto max-w-2xl space-y-6 px-6 py-10">
            <section className="card space-y-3">
                <h2 className="font-display text-3xl font-bold text-pine">Guests ({guests.length})</h2>
                <GuestList guests={guests} locked={drawn} />
            </section>

            <section className="card space-y-3">
                <h2 className="font-display text-3xl font-bold text-pine">Mutual pairs</h2>
                <p className="text-sm text-ink/70">
                    Two people who gift each other. Everyone else is drawn with Sattolo&apos;s algorithm.
                </p>
                <MutualPairs pairs={pairs} available={available} />
            </section>

            <section className="card space-y-3">
                <h2 className="font-display text-3xl font-bold text-pine">The draw</h2>
                <GeneratePanel drawn={drawn} pairCount={pairs.length} guestCount={guests.length} />
            </section>

            <section className="card space-y-3 !border-berry/40">
                <h2 className="font-display text-3xl font-bold text-berry">Start over</h2>
                <p className="text-sm text-ink/70">
                    Clears every guest and every match, and reopens registration.
                </p>
                <ResetEverything />
            </section>
        </div>
    );
}

export default function AdminPage() {
    return (
        <main>
            <Hero title="🎅 Admin" subtitle="Manage the guest list and the draw." />
            <Suspense
                fallback={<p className="px-6 py-10 text-center text-sm text-ink/70">Loading…</p>}
            >
                <AdminContent />
            </Suspense>
        </main>
    );
}
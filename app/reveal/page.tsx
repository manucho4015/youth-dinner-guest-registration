import { Suspense } from "react";
import Hero from "@/components/Hero";
import RevealStage from "@/components/RevealStage";
import RevealControls from "@/components/RevealControls";
import AutoRefresh from "@/components/AutoRefresh";
import { isAdmin } from "@/lib/auth";
import { getAssignmentCount, getPairAt, getRevealIndex } from "@/lib/queries";

async function RevealContent() {
    const [admin, total, index] = await Promise.all([
        isAdmin(),
        getAssignmentCount(),
        getRevealIndex(),
    ]);
    const pair = total > 0 && index > 0 ? await getPairAt(index) : null;

    return (
        <section className="mx-auto max-w-3xl space-y-8 px-6 py-10">
            {total === 0 ? (
                <div className="card py-16 text-center">
                    <p className="font-display text-4xl font-bold text-pine">The names aren&apos;t drawn yet.</p>
                </div>
            ) : (
                <RevealStage index={index} total={total} pair={pair} />
            )}
            {total > 0 && (admin ? <RevealControls index={index} total={total} /> : <AutoRefresh />)}
        </section>
    );
}

export default function RevealPage() {
    return (
        <main>
            <Hero title="🎁 Secret Santa Reveal" />
            <Suspense
                fallback={
                    <section className="mx-auto max-w-3xl px-6 py-10">
                        <div className="card py-16 text-center">
                            <p className="font-display text-4xl font-bold text-pine">Loading…</p>
                        </div>
                    </section>
                }
            >
                <RevealContent />
            </Suspense>
        </main>
    );
}
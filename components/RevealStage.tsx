import type { RevealPair } from "@/lib/queries";

type Props = { index: number; total: number; pair: RevealPair | null };

export default function RevealStage({ index, total, pair }: Props) {
    if (!pair) {
        return (
            <div className="card py-16 text-center">
                <p className="font-display text-5xl font-bold text-pine">Get ready…</p>
                <p className="mt-3 text-ink/70">The first pair appears when the host starts the reveal.</p>
            </div>
        );
    }

    return (
        <div key={index} className="reveal-pop card px-6 py-12 text-center">
            <p className="text-sm font-semibold text-ink/60">
                {index} of {total}
            </p>
            <p className="mt-6 break-words font-display text-5xl font-bold text-berry sm:text-7xl">
                {pair.giver}
            </p>
            <p className="my-5 text-4xl" aria-hidden>
                {pair.mutual ? "🎁 ⇄ 🎁" : "🎁"}
            </p>
            <p className="text-sm font-semibold text-ink/60">
                {pair.mutual ? "are gifting each other" : "is gifting"}
            </p>
            <p className="mt-2 break-words font-display text-5xl font-bold text-pine sm:text-7xl">
                {pair.receiver}
            </p>
        </div>
    );
}
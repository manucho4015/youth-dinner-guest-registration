import { removeMutualPair } from "@/app/actions";
import type { Guest, MutualPair } from "@/lib/queries";
import Button from "../Button";
import MutualPairForm from "./MutualPairForm";

export default function MutualPairs({
    pairs,
    available,
}: {
    pairs: MutualPair[];
    available: Guest[];
}) {
    return (
        <div className="space-y-4">
            {pairs.length > 0 && (
                <ul className="divide-y divide-gold/30">
                    {pairs.map((p) => (
                        <li key={`${p.a}-${p.b}`} className="flex items-center justify-between py-2">
                            <span className="font-semibold">
                                {p.aName} <span aria-label="gifts and receives from">⇄</span> {p.bName}
                            </span>
                            <form action={removeMutualPair}>
                                <input type="hidden" name="a" value={p.a} />
                                <input type="hidden" name="b" value={p.b} />
                                <Button variant="ghost" className="!px-3 !py-1 text-xs">
                                    Remove
                                </Button>
                            </form>
                        </li>
                    ))}
                </ul>
            )}
            <MutualPairForm guests={available} />
        </div>
    );
}
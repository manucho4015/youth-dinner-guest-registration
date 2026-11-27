import { removeGuest } from "@/app/actions";
import type { Guest } from "@/lib/queries";
import Button from "../Button";

export default function GuestList({ guests, locked }: { guests: Guest[]; locked: boolean }) {
    if (guests.length === 0) {
        return <p className="text-sm text-ink/70">No guests yet. Share the landing page link.</p>;
    }
    return (
        <ul className="divide-y divide-gold/30">
            {guests.map((g) => (
                <li key={g.id} className="flex items-center justify-between py-2">
                    <span className="font-semibold">{g.name}</span>
                    {!locked && (
                        <form action={removeGuest}>
                            <input type="hidden" name="id" value={g.id} />
                            <Button variant="ghost" className="!px-3 !py-1 text-xs" aria-label={`Remove ${g.name}`}>
                                Remove
                            </Button>
                        </form>
                    )}
                </li>
            ))}
        </ul>
    );
}
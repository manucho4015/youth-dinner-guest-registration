"use client";

import { useActionState } from "react";
import { addMutualPair, type FormState } from "@/app/actions";
import type { Guest } from "@/lib/queries";
import Button from "../Button";

export default function MutualPairForm({ guests }: { guests: Guest[] }) {
    const [state, action] = useActionState<FormState, FormData>(addMutualPair, null);
    const notEnough = guests.length < 2;

    return (
        <form action={action} className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
                {(["a", "b"] as const).map((name, i) => (
                    <select
                        key={name}
                        name={name}
                        required
                        defaultValue=""
                        disabled={notEnough}
                        aria-label={i === 0 ? "First person" : "Second person"}
                        className="field"
                    >
                        <option value="" disabled>
                            {i === 0 ? "First person" : "Second person"}
                        </option>
                        {guests.map((g) => (
                            <option key={g.id} value={g.id}>
                                {g.name}
                            </option>
                        ))}
                    </select>
                ))}
            </div>
            <Button disabled={notEnough}>Gift each other 🔁</Button>
            {state && (
                <p role="status" className={`text-sm font-semibold ${state.ok ? "text-pine" : "text-berry"}`}>
                    {state.message}
                </p>
            )}
        </form>
    );
}
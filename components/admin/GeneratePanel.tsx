"use client";

import { useActionState } from "react";
import Link from "next/link";
import { generateAssignments, resetAssignments, type FormState } from "@/app/actions";
import Button from "../Button";

type Props = { drawn: boolean; pairCount: number; guestCount: number };

export default function GeneratePanel({ drawn, pairCount, guestCount }: Props) {
    const [state, action] = useActionState<FormState, FormData>(generateAssignments, null);

    return (
        <div className="space-y-4">
            {!drawn ? (
                <form action={action} className="space-y-3">
                    <p className="text-sm text-ink/70">
                        {guestCount} {guestCount === 1 ? "guest" : "guests"}, {pairCount} mutual{" "}
                        {pairCount === 1 ? "pair" : "pairs"}. Registration closes once you draw.
                    </p>
                    <Button disabled={guestCount < 2}>Draw names 🎲</Button>
                </form>
            ) : (
                <div className="space-y-3">
                    <p className="text-sm font-semibold text-pine">The names are drawn.</p>
                    <div className="flex flex-wrap gap-3">
                        <Link href="/reveal" className="btn">
                            Open the reveal 🎁
                        </Link>
                        <form action={resetAssignments}>
                            <Button variant="ghost">Reset the draw</Button>
                        </form>
                    </div>
                </div>
            )}
            {state && (
                <p role="status" className={`text-sm font-semibold ${state.ok ? "text-pine" : "text-berry"}`}>
                    {state.message}
                </p>
            )}
        </div>
    );
}
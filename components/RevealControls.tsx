"use client";

import { useCallback, useEffect, useTransition } from "react";
import { stepReveal } from "@/app/actions";
import Button from "./Button";

export default function RevealControls({ index, total }: { index: number; total: number }) {
    const [pending, start] = useTransition();

    const go = useCallback(
        (delta: 1 | -1) => {
            if (pending) return;
            start(async () => {
                await stepReveal(delta);
            });
        },
        [pending],
    );

    // Handy on a projector: → / Space = next, ← = back
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "ArrowRight" || e.key === " ") {
                e.preventDefault();
                go(1);
            }
            if (e.key === "ArrowLeft") go(-1);
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [go]);

    const done = index >= total;

    return (
        <div className="flex items-center justify-center gap-3">
            <Button type="button" variant="ghost" disabled={index === 0 || pending} onClick={() => go(-1)}>
                Back
            </Button>
            <Button type="button" loading={pending} disabled={done} onClick={() => go(1)}>
                {index === 0 ? "Start the reveal 🎁" : done ? "That's everyone! 🎉" : "Next pair"}
            </Button>
        </div>
    );
}
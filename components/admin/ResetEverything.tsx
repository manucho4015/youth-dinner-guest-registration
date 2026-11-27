"use client";

import { useState } from "react";
import { resetEverything } from "@/app/actions";
import Button from "../Button";

export default function ResetEverything() {
    const [confirming, setConfirming] = useState(false);

    if (!confirming) {
        return (
            <Button type="button" variant="ghost" onClick={() => setConfirming(true)}>
                Reset everything
            </Button>
        );
    }

    return (
        <form
            action={async () => {
                await resetEverything();
                setConfirming(false);
            }}
            className="space-y-3"
        >
            <p role="alert" className="text-sm font-semibold text-berry">
                This deletes all guests, mutual pairs, and the draw. It can&apos;t be undone.
            </p>
            <div className="flex flex-wrap gap-3">
                <Button>Yes, delete everything</Button>
                <Button type="button" variant="ghost" onClick={() => setConfirming(false)}>
                    Cancel
                </Button>
            </div>
        </form>
    );
}
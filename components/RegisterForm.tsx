"use client";

import { useActionState } from "react";
import { registerGuest, type FormState } from "@/app/actions";
import Button from "./Button";

export default function RegisterForm() {
    const [state, action] = useActionState<FormState, FormData>(registerGuest, null);

    return (
        <form action={action} className="card space-y-4">
            <label htmlFor="name" className="block text-sm text-ink/70">
                Add your name to the guest list. You'll be included in the Secret Santa draw.
            </label>
            <input
                id="name"
                name="name"
                required
                minLength={2}
                maxLength={60}
                autoComplete="name"
                placeholder="Your full name"
                className="field"
            />
            <Button className="w-full">Join the list 🎁</Button>
            {state && (
                <p
                    role="status"
                    className={`text-sm font-semibold ${state.ok ? "text-pine" : "text-berry"}`}
                >
                    {state.message}
                </p>
            )}
        </form>
    );
}
"use client";

import { useActionState } from "react";
import { adminLogin, type FormState } from "@/app/actions";
import Button from "./Button";

export default function AdminLogin() {
    const [state, action] = useActionState<FormState, FormData>(adminLogin, null);

    return (
        <form action={action} className="card space-y-3">
            <input
                type="password"
                name="password"
                required
                autoComplete="current-password"
                placeholder="Admin password"
                aria-label="Admin password"
                className="field"
            />
            <Button className="w-full">Sign in</Button>
            {state && !state.ok && (
                <p role="alert" className="text-sm font-semibold text-berry">
                    {state.message}
                </p>
            )}
        </form>
    );
}
"use client";

import { useFormStatus } from "react-dom";
import type { ButtonHTMLAttributes } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
    loading?: boolean;
    variant?: "solid" | "ghost";
};

/** Shows a spinner while its parent <form> action is pending (or when `loading` is set). */
export default function Button({
    loading,
    variant = "solid",
    className = "",
    children,
    disabled,
    ...rest
}: Props) {
    const { pending } = useFormStatus();
    const busy = loading || pending;
    return (
        <button
            {...rest}
            disabled={disabled || busy}
            className={`${variant === "solid" ? "btn" : "btn-ghost"} gap-2 ${className}`}
        >
            {busy && (
                <span className="size-4 animate-spin rounded-full border-2 border-current/30 border-t-current" />
            )}
            {children}
        </button>
    );
}
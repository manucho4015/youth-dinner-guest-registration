"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Guests' screens poll so they follow along as the host advances. */
export default function AutoRefresh({ everyMs = 3000 }: { everyMs?: number }) {
    const router = useRouter();
    useEffect(() => {
        const id = setInterval(() => router.refresh(), everyMs);
        return () => clearInterval(id);
    }, [router, everyMs]);
    return null;
}
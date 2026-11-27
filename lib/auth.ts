import { cookies } from "next/headers";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";

const COOKIE = "santa_admin";

function secret() {
    const s = process.env.ADMIN_PASSWORD;
    if (!s) throw new Error("ADMIN_PASSWORD is not set");
    return s;
}

const sessionToken = () =>
    createHmac("sha256", secret()).update("santa-admin-session").digest("hex");

function safeEqual(a: string, b: string) {
    const x = createHash("sha256").update(a).digest();
    const y = createHash("sha256").update(b).digest();
    return timingSafeEqual(x, y);
}

export async function isAdmin() {
    const value = (await cookies()).get(COOKIE)?.value;
    return !!value && safeEqual(value, sessionToken());
}

export async function loginAdmin(password: string) {
    if (!safeEqual(password, secret())) return false;
    (await cookies()).set(COOKIE, sessionToken(), {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 12,
    });
    return true;
}
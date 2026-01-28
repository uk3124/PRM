'use server';

import { signOut } from "@/lib/auth";
import { cookies } from "next/headers";

export async function signOutAction() {
    const cookieStore = await cookies();

    // Clear impersonation cookie
    cookieStore.set("impersonate_id", "", {
        path: "/",
        maxAge: 0
    });

    // Valid NextAuth signOut options
    await signOut({
        redirectTo: "/login",
        redirect: true
    });
}

"use server";

import { auth } from "@/lib/auth";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { logActivity } from "@/lib/audit";

export async function startImpersonation(targetUserId: string) {
    const session = await auth();

    // Security Check: Only Admins can impersonate
    if (!session || !session.user) {
        return { success: false, error: "Unauthorized" };
    }
    const userRole = (session.user as any).role;
    if (userRole !== 'DEV_ADMIN' && userRole !== 'BUSINESS_ADMIN') {
        return { success: false, error: "Unauthorized" };
    }

    // Verify target user exists
    const targetUser = await prisma.user.findUnique({
        where: { id: targetUserId }
    });

    if (!targetUser) {
        return { success: false, error: "User not found" };
    }

    // Prevent impersonating other admins (optional, but good practice per requirements)
    if (targetUser.role !== 'PARTNER_USER') {
        return { success: false, error: "Cannot impersonate other admins" };
    }

    // Set Impersonation Cookie
    const cookieStore = await cookies();
    cookieStore.set("impersonate_id", targetUserId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60, // 1 hour
    });

    console.log(`[Impersonation] Admin ${session.user?.email} started impersonating ${targetUser.email}`);

    // Log Audit Action
    if (session.user?.id) {
        await logActivity(
            "IMPERSONATE_START",
            "User",
            targetUser.id,
            { targetEmail: targetUser.email, actorEmail: session.user.email }
        );
    }

    // Redirect to the target user's dashboard
    redirect("/partner/dashboard");
}

export async function stopImpersonation() {
    const session = await auth();
    const cookieStore = await cookies();
    const impersonatedId = cookieStore.get("impersonate_id")?.value;

    // Clear the impersonation cookie by setting it to expire immediately
    cookieStore.set("impersonate_id", "", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 0, // Expire immediately
    });

    if (session?.user?.id && impersonatedId) {
        await logActivity(
            "IMPERSONATE_STOP",
            "User",
            impersonatedId,
            { actorEmail: session.user.email }
        );
    }

    // Force revalidation of all pages to clear cached session state
    revalidatePath("/", "layout");

    return { success: true };
}

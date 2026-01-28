import { auth } from "@/lib/auth";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";

export interface EffectiveSession {
    user: {
        id: string;
        name?: string | null;
        email?: string | null;
        image?: string | null;
        role: string;
    };
    isImpersonating?: boolean;
    realUser?: {
        id: string;
        name?: string | null;
        email?: string | null;
        role: string;
    };
    expires: string;
}

export async function getEffectiveSession(): Promise<EffectiveSession | null> {
    const session = await auth();
    if (!session?.user) return null;

    // Check if session has impersonation flag (set by auth.ts)
    const isImpersonating = (session.user as any).isImpersonating;

    if (isImpersonating) {
        return {
            user: {
                id: session.user.id || '',
                name: session.user.name,
                email: session.user.email,
                image: session.user.image,
                role: (session.user as any).role
            },
            isImpersonating: true,
            realUser: {
                id: (session.user as any).originalId || '', // We didn't explicitly map originalId in session callback, let's just rely on name/role
                name: (session.user as any).originalName,
                email: (session.user as any).originalEmail,
                role: (session.user as any).originalRole
            },
            expires: session.expires
        };
    }

    // Standard Session
    return {
        user: {
            id: session.user.id || '',
            name: session.user.name,
            email: session.user.email,
            image: session.user.image,
            role: (session.user as any).role || 'USER'
        },
        expires: session.expires
    };
}

/**
 * Check if the current user is an admin (DEV_ADMIN or BUSINESS_ADMIN)
 */
export function isAdmin(role: string): boolean {
    return role === 'DEV_ADMIN' || role === 'BUSINESS_ADMIN';
}

/**
 * Check if the current user is a partner
 */
export function isPartner(role: string): boolean {
    return role === 'PARTNER_USER';
}

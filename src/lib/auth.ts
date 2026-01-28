import NextAuth, { NextAuthConfig } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import OktaProvider from "next-auth/providers/okta";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";

import { authConfig as edgeConfig } from "./auth.config";

const providers: NextAuthConfig["providers"] = [
    CredentialsProvider({
        name: "Credentials",
        credentials: {
            email: { label: "Email", type: "email" },
            password: { label: "Password", type: "password" },
        },
        async authorize(credentials) {
            if (!credentials?.email || !credentials?.password) return null;

            // Lazy-load prisma to avoid edge runtime issues
            const { prisma } = await import("@/lib/db");

            const user = await prisma.user.findUnique({
                where: { email: credentials.email as string },
            });

            if (!user || !user.password) return null;

            const isValid = await bcrypt.compare(
                credentials.password as string,
                user.password
            );

            if (!isValid) return null;

            return {
                id: user.id,
                name: user.name,
                email: user.email,
                image: user.image,
                role: user.role, // Custom field
            };
        },
    }),
];

if (process.env.OKTA_CLIENT_ID) {
    providers.push(
        OktaProvider({
            clientId: process.env.OKTA_CLIENT_ID,
            clientSecret: process.env.OKTA_CLIENT_SECRET,
            issuer: process.env.OKTA_ISSUER,
        })
    );
}

export const authConfig = {
    trustHost: true,
    ...edgeConfig,
    session: {
        strategy: "jwt", // Use JWT instead of database sessions for edge compatibility
    },
    providers,
    callbacks: {
        ...edgeConfig.callbacks,
        async jwt({ token, user, trigger, session }) {
            // 1. Initial Sign In - Store Original Identity
            if (user) {
                token.id = user.id;
                token.role = (user as any).role;
                token.name = user.name;
                token.email = user.email;
                token.picture = user.image;

                token.originalId = user.id;
                token.originalRole = (user as any).role;
                token.originalName = user.name;
                token.originalEmail = user.email;
            }

            // 2. Check for Impersonation Cookie
            const cookieStore = await cookies();
            const impersonateId = cookieStore.get("impersonate_id")?.value;

            // 3. Apply Impersonation or Revert
            // Only allow if original user was Admin
            const canImpersonate =
                token.originalRole === 'DEV_ADMIN' ||
                token.originalRole === 'BUSINESS_ADMIN';

            if (impersonateId && canImpersonate) {
                // If we are already impersonating the SAME user, verify we shouldn't fetch DB again?
                // But safer to fetch to get fresh data or if ID changed. 
                // However, do strictly needed check:
                if (token.id !== impersonateId || !token.isImpersonating) {
                    const { prisma } = await import("@/lib/db");
                    const targetUser = await prisma.user.findUnique({
                        where: { id: impersonateId }
                    });

                    if (targetUser) {
                        token.id = targetUser.id;
                        token.role = targetUser.role;
                        token.name = targetUser.name;
                        token.email = targetUser.email;
                        token.picture = targetUser.image;
                        token.isImpersonating = true;
                    }
                }
            } else {
                // Revert to Original if needed
                if (token.isImpersonating) {
                    if (token.originalId) {
                        token.id = token.originalId as string;
                        token.role = token.originalRole;
                        token.name = token.originalName as string;
                        token.email = token.originalEmail as string;
                    }
                    token.isImpersonating = false;
                }
            }

            return token;
        },
        async session({ session, token }) {
            if (token && session.user) {
                (session.user as any).role = token.role;
                (session.user as any).id = token.id;
                (session.user as any).isImpersonating = (token as any).isImpersonating;
                if ((token as any).isImpersonating) {
                    (session.user as any).originalRole = token.originalRole;
                    (session.user as any).originalName = token.originalName;
                    (session.user as any).originalEmail = token.originalEmail;
                }
            }
            return session;
        }
    }
} satisfies NextAuthConfig;

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);

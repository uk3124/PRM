import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { getEffectiveSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { ContentParser } from "@/lib/content-parser";

interface PageProps {
    params: Promise<{
        slug: string;
    }>;
}

export default async function CustomPage({ params }: PageProps) {
    const { slug } = await params;
    const session = await getEffectiveSession();

    if (!session) {
        redirect("/login");
    }

    const page = await prisma.page.findUnique({
        where: {
            slug,
            published: true
        },
    });

    if (!page) {
        notFound();
    }

    // Role-based Access Control
    // If targetRoles is defined and not empty, user must have one of these roles
    if (page.targetRoles && page.targetRoles.length > 0) {
        const allowedRoles = page.targetRoles.split(",");
        const userRole = session.user.role || "";

        if (!allowedRoles.includes(userRole)) {
            // Check if user is an admin impersonating partner, they should probably see it?
            // Or if we want strict enforcement:
            // For now, let's treat impersonators as the role they are acting as (or just check real role if needed)
            // But usually admins can see everything. Let's strictly block if role doesn't match.
            // UNLESS the user is a DEV_ADMIN or BUSINESS_ADMIN themselves and just viewing it?
            // The requirement implies visibility filters for *partners*. Admins editing likely have access via admin panel.
            // But accessing /partner/... path means viewing as partner. 
            // If I am DEV_ADMIN, I should arguably be able to see it.

            const isSystemAdmin = session.user.role === 'DEV_ADMIN' || session.user.role === 'BUSINESS_ADMIN';

            if (!isSystemAdmin) {
                notFound(); // Or show a specific "Access Denied" page
            }
        }
    }

    // Partner Type Access Control
    if (page.targetPartners && page.targetPartners.length > 0) {
        const allowedTypes = page.targetPartners.split(",");

        // Fetch user's partner profile to get their type
        const partnerProfile = await prisma.partnerProfile.findUnique({
            where: { userId: session.user.id }
        });

        const userPartnerType = partnerProfile?.partnerType || "";

        // If user is admin (no partner profile), allow access?
        const isSystemAdmin = session.user.role === 'DEV_ADMIN' || session.user.role === 'BUSINESS_ADMIN';

        if (!allowedTypes.includes(userPartnerType) && !isSystemAdmin) {
            notFound();
        }
    }

    // Get partner profile for visibility filtering
    const partnerProfile = await prisma.partnerProfile.findUnique({
        where: { userId: session.user.id },
    });

    // Build user context for visibility filtering
    const userContext = {
        role: session.user.role || 'PARTNER_USER',
        tier: partnerProfile?.tier || 'Registered',
        region: partnerProfile?.region || '',
        partnerType: partnerProfile?.partnerType || '',
    };

    // Fetch navigation items for mega-menu (with visibility filtering)
    const { getNavigationItems } = await import("@/app/actions/content");
    const navigationItems = await getNavigationItems(userContext);

    const role = session.isImpersonating ? 'PARTNER' : (session.user.role === 'PARTNER_USER' ? 'PARTNER' : 'ADMIN');

    return (
        <DashboardLayout
            role={role}
            userName={session.user.name || "Partner"}
            isImpersonating={session.isImpersonating}
            partnerEmail={session.user.email ?? undefined}
            adminName={session.realUser?.name ?? undefined}
            navigationItems={navigationItems}
        >
            <div className="container mx-auto px-4 py-8">
                <h1 className="text-4xl font-bold mb-8 text-[#040E15]">{page.title}</h1>
                <article className="prose prose-lg max-w-none prose-headings:text-[#040E15] prose-h1:text-[#040E15] prose-a:text-[#00A4D9]">
                    <ContentParser content={page.content} />
                </article>
            </div>
        </DashboardLayout>
    );
}


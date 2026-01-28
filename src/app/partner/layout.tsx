
import { getEffectiveSession } from "@/lib/session";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getNavigationItems } from "@/app/actions/content";
import ChatWidget from "@/components/chat/ChatWidget";

export default async function PartnerLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await getEffectiveSession();

    if (!session) {
        redirect("/login");
    }

    // Restrict access for Admins who are not impersonating
    if (session.user.role !== 'PARTNER_USER' && !session.isImpersonating) {
        redirect("/admin/dashboard");
    }

    // Determine role for layout
    const role = session.isImpersonating ? 'PARTNER' : (session.user.role === 'PARTNER_USER' ? 'PARTNER' : 'ADMIN');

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

    // Fetch navigation items
    const navigationItems = await getNavigationItems(userContext);

    return (
        <DashboardLayout
            role={role}
            userName={session.user.name || "Partner"}
            isImpersonating={session.isImpersonating}
            partnerEmail={session.user.email ?? undefined}
            adminName={session.realUser?.name ?? undefined}
            navigationItems={navigationItems}
        >
            {children}
            <ChatWidget userName={session.user.name || "Partner"} />
        </DashboardLayout>
    );
}

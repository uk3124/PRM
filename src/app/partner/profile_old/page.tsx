import { getEffectiveSession } from "@/lib/session";
import DashboardLayout from "@/components/layout/DashboardLayout";
import ProfileForm from "@/components/partner/profile/ProfileForm";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getNavigationItems } from "@/app/actions/content";

export default async function PartnerProfilePage() {
    const session = await getEffectiveSession();
    if (!session) redirect("/login");

    const { user, isImpersonating, realUser } = session;

    // Get partner profile for visibility filtering
    const partnerProfile = await prisma.partnerProfile.findUnique({
        where: { userId: user.id },
    });

    const userContext = {
        role: user.role || 'PARTNER_USER',
        tier: partnerProfile?.tier || 'Registered',
        region: partnerProfile?.region || '',
        partnerType: partnerProfile?.partnerType || '',
    };

    const navigationItems = await getNavigationItems(userContext);

    const isPartner = session.user.role === 'PARTNER_USER' || isImpersonating;
    const itemRole = isPartner ? "PARTNER" : "ADMIN";

    return (
        <DashboardLayout
            role={itemRole}
            userName={user?.name || "Partner"}
            isImpersonating={isImpersonating}
            partnerEmail={user?.email ?? undefined}
            adminName={realUser?.name ?? undefined}
            permissions={(user as any).permissions}
            userRole={(user as any).role}
            navigationItems={navigationItems}
        >
            <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
                    <p className="text-gray-500">Manage your personal information.</p>
                </div>
                <ProfileForm user={user} />
            </div>
        </DashboardLayout>
    );
}

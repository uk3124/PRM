import { getEffectiveSession } from "@/lib/session";
import { getFormById } from "@/app/actions/form";
import DashboardLayout from "@/components/layout/DashboardLayout";
import FormViewerClient from "./FormViewerClient";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getNavigationItems } from "@/app/actions/content";

export default async function PartnerFormPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const session = await getEffectiveSession();
    const resolvedParams = await params;

    if (!session) {
        redirect("/login");
    }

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

    const { success, form, error } = await getFormById(resolvedParams.id);

    if (!success || !form) {
        return (
            <DashboardLayout
                role={(session.user.role === 'PARTNER_USER' || session.isImpersonating) ? "PARTNER" : "ADMIN"}
                userName={session.user.name || "User"}
                isImpersonating={session.isImpersonating}
                partnerEmail={session.user.email || ""}
                adminName={session.realUser?.name || ""}
                navigationItems={navigationItems}
            >
                <div className="flex items-center justify-center min-h-[60vh]">
                    <div className="text-center">
                        <h1 className="text-2xl font-bold text-gray-800">Form Not Found</h1>
                        <p className="text-gray-500 mt-2">The form you are looking for does not exist or has been removed.</p>
                    </div>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout
            role={(session.user.role === 'PARTNER_USER' || session.isImpersonating) ? "PARTNER" : "ADMIN"}
            userName={session.user.name || "User"}
            isImpersonating={session.isImpersonating}
            partnerEmail={session.user.email || ""}
            adminName={session.realUser?.name || ""}
            navigationItems={navigationItems}
        >
            <div className="container mx-auto px-4 py-8">
                <FormViewerClient form={form} userId={session.user.id} isAdmin={!!session.realUser} />
            </div>
        </DashboardLayout>
    );
}

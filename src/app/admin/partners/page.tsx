import { getEffectiveSession } from "@/lib/session";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { PartnersClient } from "@/components/admin/partners/PartnersClient";
import { redirect } from "next/navigation";

export default async function PartnersPage() {
    const session = await getEffectiveSession();
    if (!session || (session.user as any).role === 'PARTNER_USER') redirect("/login");

    const { user, isImpersonating, realUser } = session;

    return (
        <DashboardLayout
            role="ADMIN"
            userName={user?.name || "Admin"}
            isImpersonating={isImpersonating}
            partnerEmail={user?.email ?? undefined}
            adminName={realUser?.name ?? undefined}
            permissions={(user as any).permissions}
            userRole={(user as any).role}
        >
            <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Partner Management</h1>
                    <p className="text-gray-500">Manage partner profiles and statuses.</p>
                </div>
                <PartnersClient />
            </div>
        </DashboardLayout>
    );
}

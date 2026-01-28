import { getEffectiveSession } from "@/lib/session";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { AnalyticsClient } from "@/components/admin/analytics/AnalyticsClient";
import { redirect } from "next/navigation";

export default async function AnalyticsPage() {
    const session = await getEffectiveSession();
    if (!session || !['DEV_ADMIN', 'BUSINESS_ADMIN'].includes((session.user as any).role)) redirect("/login");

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
                    <h1 className="text-2xl font-bold text-gray-900">Advanced Analytics</h1>
                    <p className="text-gray-500">Insights into user behavior and traffic.</p>
                </div>
                <AnalyticsClient />
            </div>
        </DashboardLayout>
    );
}

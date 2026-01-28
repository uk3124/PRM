import { getEffectiveSession } from "@/lib/session";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { AdminDealsClient } from "./client";
import { redirect } from "next/navigation";

export default async function AdminDealsPage() {
    const session = await getEffectiveSession();
    if (!session || (session.user as any).role === 'PARTNER_USER') redirect("/login");
    // Ensure only admins access this

    const { user, isImpersonating, realUser } = session;

    return (
        <DashboardLayout
            role="ADMIN"
            userName={user?.name || "Admin"}
            isImpersonating={isImpersonating}
            partnerEmail={user?.email ?? undefined}
            adminName={realUser?.name ?? undefined}
        >
            <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Deal Registration</h1>
                    <p className="text-gray-500">Review and manage partner submitted deals.</p>
                </div>
                <AdminDealsClient />
            </div>
        </DashboardLayout>
    );
}

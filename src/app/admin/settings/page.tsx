import { getEffectiveSession } from "@/lib/session";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { redirect } from "next/navigation";
import SettingsClient from "./SettingsClient";

export default async function SettingsPage() {
    const session = await getEffectiveSession();

    if (!session || session.user.role === 'PARTNER_USER') {
        redirect("/login");
    }

    // Pass strictly serialized data if needed, but session user should be fine
    const role = session.user.role;

    return (
        <DashboardLayout
            role={session.isImpersonating ? "PARTNER" : "ADMIN"}
            userName={session.user.name || "Admin"}
            isImpersonating={session.isImpersonating}
            partnerEmail={session.user.email || ""}
            adminName={session.realUser?.name || ""}
            permissions={(session.user as any).permissions || ""}
            userRole={session.user.role}
        >
            <div className="space-y-6">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Settings</h1>
                    <p className="text-gray-500 dark:text-gray-400">Manage your portal configuration and preferences.</p>
                </div>

                <SettingsClient user={session.user} role={role} />
            </div>
        </DashboardLayout>
    );
}

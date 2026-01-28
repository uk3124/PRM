import PageEditor from "@/components/admin/content/PageEditor";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { getEffectiveSession } from "@/lib/session";
import { redirect } from "next/navigation";

export default async function NewPage() {
    const session = await getEffectiveSession();

    if (!session || session.user.role !== 'DEV_ADMIN') {
        redirect("/admin/settings");
    }

    return (
        <DashboardLayout
            role={session.isImpersonating ? "PARTNER" : "ADMIN"}
            userName={session.user.name || "Admin"}
            isImpersonating={session.isImpersonating}
            partnerEmail={session.user.email || ""}
            adminName={session.realUser?.name || ""}
        >
            <div className="container mx-auto px-4 py-8">
                <PageEditor />
            </div>
        </DashboardLayout>
    );
}

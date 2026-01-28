import { getEffectiveSession } from "@/lib/session";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { getForms } from "@/app/actions/form";
import FormListClient from "./client";
import { redirect } from "next/navigation";

export default async function FormsPage() {
    const session = await getEffectiveSession();

    if (!session) {
        redirect("/login");
    }

    const { forms, success } = await getForms();

    return (
        <DashboardLayout
            role={session.isImpersonating ? "PARTNER" : "ADMIN"}
            userName={session.user.name || "Admin User"}
            isImpersonating={session.isImpersonating}
            partnerEmail={session.user.email || ""}
            adminName={session.realUser?.name || ""}
            permissions={(session.user as any).permissions}
            userRole={(session.user as any).role}
        >
            <div className="max-w-7xl mx-auto">
                <FormListClient initialForms={success ? forms || [] : []} />
            </div>
        </DashboardLayout>
    );
}

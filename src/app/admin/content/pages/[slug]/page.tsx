import PageEditor from "@/components/admin/content/PageEditor";
import { getPage } from "@/app/actions/content";
import { notFound, redirect } from "next/navigation";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { getEffectiveSession } from "@/lib/session";

interface PageProps {
    params: Promise<{
        slug: string;
    }>;
}

export default async function EditPage({ params }: PageProps) {
    const { slug } = await params;
    const session = await getEffectiveSession();

    if (!session || session.user.role !== 'DEV_ADMIN') {
        redirect("/admin/settings");
    }

    const page = await getPage(slug);

    if (!page) {
        notFound();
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
                <PageEditor initialData={page} />
            </div>
        </DashboardLayout>
    );
}

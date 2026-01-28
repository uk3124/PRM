import { getBanners, getWidgets, getPages, getAllNavigationItems } from "@/app/actions/content";
import { getEffectiveSession } from "@/lib/session";
import { redirect } from "next/navigation";
import ContentTabsClient from "@/app/admin/content/ContentTabsClient";
import DashboardLayout from "@/components/layout/DashboardLayout";

export default async function ContentPage() {
    const session = await getEffectiveSession();

    // Restrict to DEV_ADMIN (System Admin) only
    if (!session || session.user.role !== 'DEV_ADMIN') {
        redirect("/admin/settings"); // Or unauthorized
    }

    const [banners, widgets, pages, navigationItems] = await Promise.all([
        getBanners(),
        getWidgets(),
        getPages(),
        getAllNavigationItems(),
    ]);

    return (
        <DashboardLayout
            role={session.isImpersonating ? "PARTNER" : "ADMIN"}
            userName={session.user.name || "Admin"}
            isImpersonating={session.isImpersonating}
            partnerEmail={session.user.email || ""}
            adminName={session.realUser?.name || ""}
            permissions={(session.user as any).permissions}
            userRole={(session.user as any).role}
        >
            <div className="space-y-6">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Content Management</h1>
                    <p className="text-gray-500 mt-2">
                        Manage homepage banners, dashboard widgets, custom pages, and navigation.
                    </p>
                </div>

                <ContentTabsClient banners={banners} widgets={widgets} pages={pages} navigationItems={navigationItems} />
            </div>
        </DashboardLayout>
    );
}


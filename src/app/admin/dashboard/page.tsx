import { getEffectiveSession } from "@/lib/session";
import { redirect } from "next/navigation";
import AdminOverview from "@/components/admin/dashboard/AdminOverview";
import BusinessOverview from "@/components/admin/dashboard/BusinessOverview";

export default async function DashboardPage() {
    const session = await getEffectiveSession();

    if (!session) {
        redirect("/login");
    }

    const isSystemAdmin = session.user.role === 'DEV_ADMIN';
    const isBusinessAdmin = session.user.role === 'BUSINESS_ADMIN';

    return (
        <div className="p-6">
            {isSystemAdmin && <AdminOverview />}
            {isBusinessAdmin && <BusinessOverview />}
            {/* Fallback for other roles if they accidentally access this page, though middleware should catch them */}
            {!isSystemAdmin && !isBusinessAdmin && (
                <div className="text-center py-20">
                    <h2 className="text-2xl font-bold text-gray-800">Welcome to Partner Portal</h2>
                    <p className="text-gray-500">Please navigate to your specific section using the sidebar.</p>
                </div>
            )}
        </div>
    );
}

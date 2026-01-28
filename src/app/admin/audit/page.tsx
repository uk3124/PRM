import { prisma } from "@/lib/db";
import AuditLogClient from "./client";
import { RefreshCw } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { getEffectiveSession } from "@/lib/session";

export default async function AuditLogPage() {
    // Fetch a large batch of logs for client-side filtering/pagination
    // In a real app with millions of rows, we'd do server-side pagination.
    const logs = await prisma.activityLog.findMany({
        orderBy: { createdAt: "desc" },
        include: {
            actor: {
                select: { name: true, email: true }
            }
        },
        take: 500
    });

    const session = await getEffectiveSession();
    if (!session || !['DEV_ADMIN', 'BUSINESS_ADMIN'].includes((session.user as any).role)) return null;

    return (
        <DashboardLayout
            role="ADMIN"
            userName={session.user.name || "Admin"}
            isImpersonating={session.isImpersonating}
            partnerEmail={session.user.email || ""}
            adminName={session.realUser?.name || ""}
            permissions={(session.user as any).permissions}
            userRole={(session.user as any).role}
        >
            <div className="max-w-7xl mx-auto space-y-8">
                <div className="flex justify-between items-end">
                    <div>
                        <h1 className="text-3xl font-bold text-[#040E15]">Audit Trail</h1>
                        <p className="text-gray-500 mt-2">Track user activities and system events.</p>
                    </div>
                    <div className="flex gap-2">
                        <button className="flex items-center gap-2 bg-white text-gray-600 px-4 py-2 rounded-xl text-sm font-semibold border border-gray-200 hover:bg-gray-50 shadow-sm">
                            <RefreshCw size={16} />
                            Refresh
                        </button>
                    </div>
                </div>

                <AuditLogClient logs={logs} />
            </div>
        </DashboardLayout>
    );
}

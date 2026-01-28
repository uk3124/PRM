import { prisma } from "@/lib/db";
import ErrorLogClient from "./ErrorLogClient";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { getEffectiveSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { AlertCircle } from "lucide-react";

export default async function ErrorsPage() {
    const session = await getEffectiveSession();
    if (!session || !['DEV_ADMIN', 'BUSINESS_ADMIN'].includes((session.user as any).role)) {
        redirect("/login");
    }

    const errors = await prisma.errorLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 100, // Limit to last 100 errors for performance
        include: {
            user: {
                select: { email: true }
            }
        }
    });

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
            <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
                <div className="flex justify-between items-end">
                    <div>
                        <h1 className="text-3xl font-bold text-[#040E15] flex items-center gap-3">
                            <AlertCircle className="text-red-500" />
                            System Errors
                        </h1>
                        <p className="text-gray-500 mt-2">Monitor recent application errors and exceptions.</p>
                    </div>
                </div>

                <ErrorLogClient errors={errors} />
            </div>
        </DashboardLayout>
    );
}

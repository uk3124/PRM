import { prisma } from "@/lib/db";
import AiAnalyticsClient from "./AiAnalyticsClient";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { getEffectiveSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { MessageSquare } from "lucide-react";

export default async function AiAnalyticsPage() {
    const session = await getEffectiveSession();
    if (!session || !['DEV_ADMIN', 'BUSINESS_ADMIN'].includes((session.user as any).role)) {
        redirect("/login");
    }

    const messages = await prisma.chatMessage.findMany({
        orderBy: { createdAt: "desc" },
        take: 100, // Limit logs
        include: {
            session: {
                include: {
                    user: {
                        select: { name: true, email: true }
                    }
                }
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
                            <MessageSquare className="text-[#00BDD5]" />
                            AI Interactions
                        </h1>
                        <p className="text-gray-500 mt-2">Log of recent chatbot conversations and user queries.</p>
                    </div>
                </div>

                <AiAnalyticsClient messages={messages} />
            </div>
        </DashboardLayout>
    );
}

"use server";

import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function deleteDashboard(id: string) {
    const session = await auth();
    if (!session?.user?.id) {
        return { success: false, error: "Unauthorized" };
    }

    try {
        const dashboard = await prisma.dashboard.findUnique({
            where: { id },
        });

        if (!dashboard || dashboard.userId !== session.user.id) {
            return { success: false, error: "Dashboard not found or permission denied" };
        }

        await prisma.dashboard.delete({
            where: { id },
        });

        revalidatePath("/admin/dashboards");
        return { success: true };
    } catch (error) {
        console.error("Failed to delete dashboard:", error);
        return { success: false, error: "Failed to delete dashboard" };
    }
}

export async function getAvailableReports(dashboardId: string) {
    const session = await auth();
    if (!session?.user?.id) {
        return { success: false, error: "Unauthorized" };
    }

    try {
        const reports = await prisma.report.findMany({
            where: {
                userId: session.user.id,
                // Optionally exclude reports already in the dashboard if we had that logic, 
                // but simpler to just fetch all for now and let UI handle/prisma handle connection idempotency
                dashboards: {
                    none: {
                        id: dashboardId
                    }
                }
            },
            orderBy: { createdAt: 'desc' }
        });

        return { success: true, reports };
    } catch (error) {
        console.error("Failed to fetch reports:", error);
        return { success: false, error: "Failed to fetch reports" };
    }
}



// Re-export for explicit client usage if needed
export async function addReportToDashboard(dashboardId: string, reportId: string) {
    const session = await auth();
    if (!session?.user?.id) return { success: false, error: "Unauthorized" };

    try {
        await prisma.dashboard.update({
            where: {
                id: dashboardId,
                userId: session.user.id
            },
            data: {
                reports: {
                    connect: { id: reportId }
                }
            }
        });

        revalidatePath(`/admin/dashboards/${dashboardId}`);
        return { success: true };
    } catch (error) {
        console.error("Failed to add report:", error);
        return { success: false, error: "Failed to add report" };
    }
}

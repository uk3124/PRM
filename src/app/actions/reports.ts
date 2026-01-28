"use server";

import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function deleteReport(id: string) {
    const session = await auth();
    if (!session?.user?.id) {
        return { success: false, error: "Unauthorized" };
    }

    try {
        const report = await prisma.report.findUnique({
            where: { id },
        });

        if (!report || report.userId !== session.user.id) {
            return { success: false, error: "Report not found or permission denied" };
        }

        await prisma.report.delete({
            where: { id },
        });

        revalidatePath("/admin/reports");
        return { success: true };
    } catch (error) {
        console.error("Failed to delete report:", error);
        return { success: false, error: "Failed to delete report" };
    }
}

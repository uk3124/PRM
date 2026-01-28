"use server";

import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function getPartners() {
    const session = await auth();
    if (!session || !['DEV_ADMIN', 'BUSINESS_ADMIN'].includes((session.user as any).role)) {
        return { success: false, error: "Unauthorized" };
    }

    try {
        const partners = await prisma.partnerProfile.findMany({
            include: {
                user: {
                    select: { name: true, email: true }
                }
            },
            orderBy: { companyName: 'asc' }
        });
        return { success: true, data: partners };

    } catch (error) {
        console.error("Failed to fetch partners:", error);
        return { success: false, error: "Failed to fetch partners" };
    }
}

export async function updatePartnerStatus(id: string, status: string) {
    const session = await auth();
    if (!session || !['DEV_ADMIN', 'BUSINESS_ADMIN'].includes((session.user as any).role)) {
        return { success: false, error: "Unauthorized" };
    }

    try {
        await prisma.partnerProfile.update({
            where: { id },
            data: { status }
        });
        revalidatePath("/admin/partners");
        return { success: true };
    } catch (error) {
        console.error("Failed to update partner status:", error);
        return { success: false, error: "Failed to update status" };
    }
}

export async function deletePartner(id: string) {
    const session = await auth();
    if (!session || !['DEV_ADMIN', 'BUSINESS_ADMIN'].includes((session.user as any).role)) {
        return { success: false, error: "Unauthorized" };
    }

    try {
        await prisma.partnerProfile.delete({
            where: { id }
        });
        revalidatePath("/admin/partners");
        return { success: true };
    } catch (error) {
        console.error("Failed to delete partner:", error);
        return { success: false, error: "Failed to delete partner" };
    }
}

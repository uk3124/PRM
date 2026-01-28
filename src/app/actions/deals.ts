"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { logActivity } from "@/lib/audit";

export async function createDeal(formData: FormData) {
    const session = await getEffectiveSession();
    if (!session || !session.user || !session.user.id) {
        return { success: false, error: "Unauthorized" };
    }

    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const amount = parseFloat(formData.get("amount") as string);
    const company = formData.get("company") as string;
    const contactName = formData.get("contactName") as string;
    const contactEmail = formData.get("contactEmail") as string;

    if (!title || !description || !amount || !company) {
        return { success: false, error: "Missing required fields" };
    }

    // Check for duplicates
    const existingDeal = await prisma.deal.findFirst({
        where: {
            userId: session.user.id,
            title: title,
            // Optionally check company too? "title" is usually unique enough for a user's deal list context
        }
    });

    if (existingDeal) {
        return { success: false, error: "A deal with this title already exists." };
    }

    try {
        await prisma.deal.create({
            data: {
                title,
                description,
                amount,
                company,
                contactName,
                contactEmail,
                userId: session.user.id,
                status: "PENDING",
            },
        });

        await logActivity("CREATE_DEAL", "Deal", title, { amount, company });

        revalidatePath("/partner/deals");
        return { success: true };
    } catch (error) {
        console.error("Failed to create deal:", error);
        return { success: false, error: "Failed to create deal" };
    }
}

import { getEffectiveSession } from "@/lib/session";

export async function getPartnerDeals() {
    const session = await getEffectiveSession();
    if (!session || !session.user || !session.user.id) {
        return { success: false, error: "Unauthorized" };
    }

    const deals = await prisma.deal.findMany({
        where: { userId: session.user.id },
        orderBy: { createdAt: "desc" },
    });

    // Handle serializing dates if needed, or rely on Server Actions auto-serialization (Next.js 14+ handles simple objects well)
    // Prisma dates are Date objects, which verify serialization.
    return { success: true, data: deals };
}

export async function getAllDeals() {
    const session = await auth();
    // Check if admin
    if (!session || !['DEV_ADMIN', 'BUSINESS_ADMIN'].includes((session.user as any).role)) {
        // Allow if impersonating? No, admins see ALL deals in admin view.
        // But wait, if an Admin is impersonating a Partner, they are in PARTNER context.
        // This action is for the ADMIN DEALS page.
        if ((session?.user as any).role === 'PARTNER_USER') {
            return { success: false, error: "Unauthorized" };
        }
    }

    const deals = await prisma.deal.findMany({
        include: {
            user: {
                select: { name: true, email: true }
            }
        },
        orderBy: { createdAt: "desc" },
    });

    return { success: true, data: deals };
}

export async function updateDealStatus(dealId: string, status: string) {
    const session = await auth();
    // Check if admin
    if (!session || !['DEV_ADMIN', 'BUSINESS_ADMIN'].includes((session.user as any).role)) {
        return { success: false, error: "Unauthorized" };
    }

    try {
        await prisma.deal.update({
            where: { id: dealId },
            data: { status },
        });
        await logActivity("UPDATE_DEAL_STATUS", "Deal", dealId, { status });
        revalidatePath("/admin/deals");
        return { success: true };
    } catch (error) {
        console.error("Failed to update status:", error);
        return { success: false, error: "Failed to update status" };
    }
}

export async function deleteDeal(dealId: string) {
    const session = await getEffectiveSession();
    if (!session || !session.user || !session.user.id) {
        return { success: false, error: "Unauthorized" };
    }

    try {
        const deal = await prisma.deal.findUnique({
            where: { id: dealId },
        });

        if (!deal) {
            return { success: false, error: "Deal not found" };
        }

        const isAdmin = ['DEV_ADMIN', 'BUSINESS_ADMIN'].includes((session.user as any).role);
        const isPartner = (session.user as any).role === 'PARTNER_USER';

        if (isPartner) {
            // Partners can only delete their own deals IF status is not APPROVED
            if (deal.userId !== session.user.id) {
                return { success: false, error: "Unauthorized: You can only delete your own deals." };
            }
            if (deal.status === 'APPROVED') {
                return { success: false, error: "Cannot delete APPROVED deals." };
            }
        } else if (!isAdmin) {
            // Neither admin nor partner (unexpected role)
            return { success: false, error: "Unauthorized" };
        }

        // Proceed to delete
        await prisma.deal.delete({
            where: { id: dealId },
        });

        revalidatePath("/partner/deals");
        revalidatePath("/admin/deals");
        return { success: true };
    } catch (error: any) {
        console.error("Failed to delete deal:", error);
        if (error.code === 'P2003') {
            return { success: false, error: "Cannot delete this deal because it is referenced by other records (e.g. quotes or activities)." };
        }
        return { success: false, error: "Failed to delete deal" };
    }
}

export async function getDealById(dealId: string) {
    const session = await auth();
    if (!session || !session.user || !session.user.id) {
        return { success: false, error: "Unauthorized" };
    }

    try {
        const deal = await prisma.deal.findUnique({
            where: { id: dealId },
            include: {
                user: {
                    select: { name: true, email: true }
                }
            }
        });

        if (!deal) {
            return { success: false, error: "Deal not found" };
        }

        const isAdmin = ['DEV_ADMIN', 'BUSINESS_ADMIN'].includes((session.user as any).role);

        // Partners can only access their own deals
        if ((session.user as any).role === 'PARTNER_USER' && deal.userId !== session.user.id) {
            return { success: false, error: "Unauthorized" };
        }

        return { success: true, deal };
    } catch (error) {
        console.error("Failed to get deal:", error);
        return { success: false, error: "Failed to get deal" };
    }
}

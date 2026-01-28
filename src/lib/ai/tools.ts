import { prisma } from "@/lib/db";

export const getPipelineValue = async (userId: string) => {
    // Aggregate deal amounts for the user
    const deals = await prisma.deal.findMany({
        where: { userId },
        select: { amount: true, status: true }
    });

    const total = deals.reduce((sum, deal) => sum + deal.amount, 0);
    const byStatus = deals.reduce((acc, deal) => {
        acc[deal.status] = (acc[deal.status] || 0) + deal.amount;
        return acc;
    }, {} as Record<string, number>);

    return { total, byStatus, count: deals.length };
};

export const listDeals = async (userId: string, limit: number = 5) => {
    return await prisma.deal.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: limit,
        select: { title: true, amount: true, status: true, company: true }
    });
};

export const getPartnerInfo = async (userId: string) => {
    return await prisma.partnerProfile.findUnique({
        where: { userId },
        select: { tier: true, partnerType: true, status: true, companyName: true }
    });
};

export const getUserDetails = async (userId: string) => {
    return await prisma.user.findUnique({
        where: { id: userId },
        select: { name: true, email: true, role: true }
    });
};

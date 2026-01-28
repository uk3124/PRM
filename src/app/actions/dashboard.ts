'use server'

import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function getAdminDashboardMetrics() {
    const session = await auth();
    if (session?.user?.role !== 'DEV_ADMIN' && session?.user?.role !== 'BUSINESS_ADMIN') {
        throw new Error("Unauthorized");
    }

    const [
        partnerCount,
        aiMessageCount,
        knowledgeCount,
        errorCount,
        recentErrors,
        recentAuditLogs,
        allUsers,
        recentActivity
    ] = await Promise.all([
        prisma.partnerProfile.count({ where: { status: 'Active' } }),
        prisma.chatMessage.count(),
        prisma.documentEmbedding.count(),
        prisma.errorLog.count({
            where: {
                createdAt: {
                    gte: new Date(Date.now() - 24 * 60 * 60 * 1000) // Last 24h
                }
            }
        }),
        prisma.errorLog.findMany({
            take: 5,
            orderBy: { createdAt: 'desc' },
            include: { user: { select: { email: true } } }
        }),
        prisma.activityLog.findMany({
            take: 5,
            orderBy: { createdAt: 'desc' },
            include: { actor: { select: { name: true, email: true } } }
        }),
        // Fetch for charts (aggregating in JS for SQLite compatibility)
        prisma.user.findMany({
            select: { createdAt: true },
            where: { createdAt: { gte: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000) } } // Last 6 months
        }),
        prisma.activityLog.findMany({
            select: { createdAt: true },
            where: { createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } } // Last 7 days
        })
    ]);

    // Aggregate User Growth (Monthly)
    const userGrowth = new Map<string, number>();
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    allUsers.forEach(u => {
        const key = `${months[u.createdAt.getMonth()]}`;
        userGrowth.set(key, (userGrowth.get(key) || 0) + 1);
    });
    const userGrowthData = Array.from(userGrowth.entries()).map(([name, count]) => ({ name, count }));

    // Aggregate Activity (Daily)
    const activityTrend = new Map<string, number>();
    recentActivity.forEach(a => {
        const key = a.createdAt.toISOString().split('T')[0].slice(5); // MM-DD
        activityTrend.set(key, (activityTrend.get(key) || 0) + 1);
    });
    // Ensure last 7 days exist
    const activityData = [];
    for (let i = 6; i >= 0; i--) {
        const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
        const key = d.toISOString().split('T')[0].slice(5);
        activityData.push({
            name: key,
            count: activityTrend.get(key) || 0
        });
    }

    // Simple DB Check for "System Health"
    let dbStatus = 'Healthy';
    try {
        await prisma.$queryRaw`SELECT 1`;
    } catch (e) {
        dbStatus = 'Degraded';
    }

    return {
        partnerCount,
        aiMessageCount,
        knowledgeCount,
        errorCount,
        recentErrors,
        recentAuditLogs,
        userGrowthData, // Return aggregated data
        activityData,   // Return aggregated data
        systemHealth: errorCount > 50 ? 'Critical' : dbStatus
    };
}

export async function getBusinessDashboardMetrics() {
    const session = await auth();
    // Allow both admin types
    if (session?.user?.role !== 'DEV_ADMIN' && session?.user?.role !== 'BUSINESS_ADMIN') {
        throw new Error("Unauthorized");
    }

    const [
        totalRevenue,
        dealCount,
        activePartners,
        pendingApprovals,
        topPartners,
        recentDeals
    ] = await Promise.all([
        prisma.deal.aggregate({ _sum: { amount: true } }),
        prisma.deal.count(),
        prisma.partnerProfile.count({ where: { status: 'Active' } }),
        prisma.deal.count({ where: { status: 'PENDING' } }),
        prisma.partnerProfile.findMany({
            take: 5,
            orderBy: { tier: 'desc' }, // Simple ordering, ideally would be by revenue
            include: { user: { select: { name: true, email: true } } }
        }),
        prisma.deal.findMany({
            take: 5,
            orderBy: { createdAt: 'desc' },
            include: { user: { select: { name: true } } }
        })
    ]);

    return {
        totalRevenue: totalRevenue._sum.amount || 0,
        dealCount,
        activePartners,
        pendingApprovals,
        topPartners,
        recentDeals
    };
}

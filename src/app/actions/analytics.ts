"use server";

import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
// Capture IP and Geo
export async function trackEvent(path: string, eventType: string = 'PAGE_VIEW', metadata: any = {}) {
    const session = await auth();
    const headersList = await headers();
    const ip = headersList.get('x-forwarded-for') || '127.0.0.1';
    const userAgent = headersList.get('user-agent');

    // Geo Lookup (Lazy load to prevent server crash if data missing)
    let geo: any = null;
    try {
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const geoip = require('geoip-lite');
        geo = geoip.lookup(ip.split(',')[0].trim());
    } catch (e) {
        console.warn("GeoIP lookup failed (module missing or data error):", e);
    }

    const enhancedMetadata = {
        ...metadata,
        ip,
        userAgent,
        country: geo?.country,
        city: geo?.city,
        region: geo?.region,
        timezone: geo?.timezone
    };

    try {
        await prisma.analyticsEvent.create({
            data: {
                eventType,
                path,
                metadata: enhancedMetadata,
                userId: session?.user?.id,
                sessionId: 'session-' + Date.now()
            }
        });
        return { success: true };
    } catch (e) {
        console.error("Failed to track event", e);
        return { success: false };
    }
}

export async function getAnalyticsStats() {
    const session = await auth();
    // Only admins
    if (!session || !['DEV_ADMIN', 'BUSINESS_ADMIN', 'ADMIN'].includes((session.user as any).role)) {
        return {
            totalViews: 0,
            uniqueVisitors: 0,
            topPages: [],
            recentActivity: [],
            countries: [],
            browsers: []
        };
    }

    const totalViews = await prisma.analyticsEvent.count({
        where: { eventType: 'PAGE_VIEW' }
    });

    const uniqueVisitors = await prisma.analyticsEvent.groupBy({
        by: ['sessionId'],
        where: { eventType: 'PAGE_VIEW' },
        _count: {
            sessionId: true
        }
    });

    const topPages = await prisma.analyticsEvent.groupBy({
        by: ['path'],
        where: { eventType: 'PAGE_VIEW' },
        _count: {
            path: true
        },
        orderBy: {
            _count: {
                path: 'desc'
            }
        },
        take: 5
    });

    const recentActivity = await prisma.analyticsEvent.findMany({
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: {
            user: {
                select: { name: true, email: true }
            }
        }
    });

    // Get verify geography from metadata - raw query might be better but for now let's fetch all and aggregate in JS (slow but works for small scale)
    // Or use prisma raw query if possible, but SQLite/Postgres JSON syntax differs.
    // Let's just fetch last 1000 events for geo stats to keep it light
    const eventsForGeo = await prisma.analyticsEvent.findMany({
        where: { eventType: 'PAGE_VIEW' },
        take: 1000,
        select: { metadata: true }
    });

    const countryMap = new Map<string, number>();
    eventsForGeo.forEach(e => {
        const meta = e.metadata as any;
        if (meta?.country) {
            countryMap.set(meta.country, (countryMap.get(meta.country) || 0) + 1);
        }
    });

    const countries = Array.from(countryMap.entries())
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

    return {
        totalViews,
        uniqueVisitors: uniqueVisitors.length,
        topPages: topPages.map(p => ({ path: p.path, count: p._count.path })),
        recentActivity,
        countries
    };
}

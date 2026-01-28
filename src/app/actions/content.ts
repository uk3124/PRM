"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

// --- Banners (CarouselSlide) ---

export async function getBanners() {
    return await prisma.carouselSlide.findMany({
        orderBy: { order: "asc" },
    });
}

export async function getBanner(id: string) {
    return await prisma.carouselSlide.findUnique({
        where: { id },
    });
}

export async function saveBanner(data: {
    id?: string;
    title: string;
    subtitle?: string;
    description?: string;
    imageUrl: string;
    ctaText?: string;
    ctaLink?: string;
    active?: boolean;
}) {
    if (data.id) {
        await prisma.carouselSlide.update({
            where: { id: data.id },
            data: {
                title: data.title,
                subtitle: data.subtitle,
                description: data.description,
                imageUrl: data.imageUrl,
                ctaText: data.ctaText,
                ctaLink: data.ctaLink,
                active: data.active,
            },
        });
    } else {
        // Get max order to append
        const last = await prisma.carouselSlide.findFirst({
            orderBy: { order: "desc" },
        });
        const order = (last?.order ?? -1) + 1;

        await prisma.carouselSlide.create({
            data: {
                title: data.title,
                subtitle: data.subtitle,
                description: data.description,
                imageUrl: data.imageUrl,
                ctaText: data.ctaText,
                ctaLink: data.ctaLink,
                active: data.active ?? true,
                order,
            },
        });
    }
    revalidatePath("/partner");
    revalidatePath("/admin/content");
}

export async function deleteBanner(id: string) {
    await prisma.carouselSlide.delete({ where: { id } });
    revalidatePath("/partner");
    revalidatePath("/admin/content");
}

export async function reorderBanners(items: { id: string; order: number }[]) {
    const transaction = items.map((item) =>
        prisma.carouselSlide.update({
            where: { id: item.id },
            data: { order: item.order },
        })
    );
    await prisma.$transaction(transaction);
    revalidatePath("/partner");
    revalidatePath("/admin/content");
}

// --- Widgets (PortalWidget) ---

export async function getWidgets() {
    return await prisma.portalWidget.findMany({
        orderBy: { order: "asc" },
    });
}

export async function getWidget(id: string) {
    return await prisma.portalWidget.findUnique({
        where: { id },
    });
}

export async function saveWidget(data: {
    id?: string;
    title: string;
    description?: string;
    imageUrl?: string;
    linkUrl: string;
    category?: string;
    active?: boolean;
}) {
    if (data.id) {
        await prisma.portalWidget.update({
            where: { id: data.id },
            data: {
                title: data.title,
                description: data.description,
                imageUrl: data.imageUrl,
                linkUrl: data.linkUrl,
                category: data.category,
                active: data.active,
            },
        });
    } else {
        const last = await prisma.portalWidget.findFirst({
            orderBy: { order: "desc" },
        });
        const order = (last?.order ?? -1) + 1;

        await prisma.portalWidget.create({
            data: {
                title: data.title,
                description: data.description,
                imageUrl: data.imageUrl,
                linkUrl: data.linkUrl,
                category: data.category,
                active: data.active ?? true,
                order,
            },
        });
    }
    revalidatePath("/partner");
    revalidatePath("/admin/content");
}

export async function deleteWidget(id: string) {
    await prisma.portalWidget.delete({ where: { id } });
    revalidatePath("/partner");
    revalidatePath("/admin/content");
}

export async function reorderWidgets(items: { id: string; order: number }[]) {
    const transaction = items.map((item) =>
        prisma.portalWidget.update({
            where: { id: item.id },
            data: { order: item.order },
        })
    );
    await prisma.$transaction(transaction);
    revalidatePath("/partner");
}

// --- Pages ---

export async function getPages() {
    return await prisma.page.findMany({
        orderBy: { title: "asc" },
    });
}

export async function getPage(slug: string) {
    return await prisma.page.findUnique({
        where: { slug },
    });
}

export async function savePage(data: {
    id?: string;
    title: string;
    slug: string;
    content: string;
    published?: boolean;
    targetRoles?: string;
    targetPartners?: string;
}) {
    if (data.id) {
        await prisma.page.update({
            where: { id: data.id },
            data: {
                title: data.title,
                slug: data.slug,
                content: data.content,
                published: data.published,
                targetRoles: data.targetRoles,
                targetPartners: data.targetPartners,
            },
        });
    } else {
        await prisma.page.create({
            data: {
                title: data.title,
                slug: data.slug,
                content: data.content,
                published: data.published ?? false,
                targetRoles: data.targetRoles,
                targetPartners: data.targetPartners,
            },
        });
    }
    revalidatePath(`/partner/pages/${data.slug}`);
    revalidatePath("/admin/content");
}

export async function deletePage(id: string) {
    await prisma.page.delete({ where: { id } });
    revalidatePath("/partner");
}

// --- Navigation Items ---

import { evaluateVisibilityFilter, UserContext } from "@/lib/visibilityEvaluator";

export async function getNavigationItems(userContext?: UserContext) {
    // Static navigation structure as requested
    const staticItems = [
        {
            id: "home",
            label: "Home",
            slug: "dashboard",
            externalUrl: "/partner/dashboard",
            icon: "LayoutDashboard",
            order: 1,
            page: null,
            children: []
        },
        {
            id: "sales",
            label: "Sales",
            slug: null,
            externalUrl: null,
            icon: "Briefcase", // Using a generic icon name, mapper will handle it or default
            order: 2,
            page: null,
            children: [
                { id: "s-console", label: "Sales Console", externalUrl: "/partner/console", order: 1, page: null, slug: null, icon: null },
                { id: "s-deals", label: "Deal Registration", externalUrl: "/partner/deals", order: 2, page: null, slug: null, icon: null },
                { id: "s-leads", label: "Sales Leads", externalUrl: "/partner/leads", order: 3, page: null, slug: null, icon: null },
                { id: "s-tools", label: "Sales Tools & Demos", externalUrl: "/partner/tools", order: 4, page: null, slug: null, icon: null },
                { id: "s-accounts", label: "Accounts", externalUrl: "/partner/accounts", order: 5, page: null, slug: null, icon: null },
                { id: "s-reports", label: "Reports", externalUrl: "/partner/reports", order: 6, page: null, slug: null, icon: null },
                { id: "s-quotes", label: "Quotes", externalUrl: "/partner/quotes", order: 7, page: null, slug: null, icon: null },
                { id: "s-opps", label: "Opportunities", externalUrl: "/partner/opportunities", order: 8, page: null, slug: null, icon: null },
                { id: "s-tracker", label: "PS Project Tracker", externalUrl: "/partner/ps-tracker", order: 9, page: null, slug: null, icon: null },
            ]
        },
        {
            id: "marketing",
            label: "Marketing",
            slug: null,
            externalUrl: null,
            icon: "Megaphone",
            order: 3,
            page: null,
            children: [
                { id: "m-home", label: "Marketing Home Page", externalUrl: "/partner/marketing", order: 1, page: null, slug: null, icon: null },
                { id: "m-collateral", label: "Marketing Collateral", externalUrl: "/partner/marketing-collateral", order: 2, page: null, slug: null, icon: null },
                { id: "m-portal", label: "Marketing Portal", externalUrl: "/partner/marketing-portal", order: 3, page: null, slug: null, icon: null },
                { id: "m-branding", label: "Branding Center", externalUrl: "/partner/branding", order: 4, page: null, slug: null, icon: null },
                { id: "m-events", label: "Events", externalUrl: "/partner/events", order: 5, page: null, slug: null, icon: null },
            ]
        },
        {
            id: "training",
            label: "Training",
            slug: null,
            externalUrl: "/partner/training",
            icon: "GraduationCap",
            order: 4,
            page: null,
            children: []
        },
        {
            id: "program",
            label: "Partner Program",
            slug: null,
            externalUrl: "/partner/program",
            icon: "Award",
            order: 5,
            page: null,
            children: []
        },
        {
            id: "incentives",
            label: "Incentives & SPIFFs",
            slug: null,
            externalUrl: "/partner/incentives",
            icon: "Gift",
            order: 6,
            page: null,
            children: []
        },
        {
            id: "communications",
            label: "Communications",
            slug: null,
            externalUrl: "/partner/communications",
            icon: "MessageSquare",
            order: 7,
            page: null,
            children: []
        },
        {
            id: "links",
            label: "Useful Links",
            slug: null,
            externalUrl: null,
            icon: "Link",
            order: 8,
            page: null,
            children: [
                { id: "l-business", label: "How To Do Business", externalUrl: "/partner/how-to", order: 1, page: null, slug: null, icon: null },
                { id: "l-csp", label: "Cloud Services Portal", externalUrl: "/partner/csp", order: 2, page: null, slug: null, icon: null },
                { id: "l-comm", label: "Community", externalUrl: "/partner/community", order: 3, page: null, slug: null, icon: null },
                { id: "l-status", label: "BloxOne Service Status", externalUrl: "/partner/status", order: 4, page: null, slug: null, icon: null },
                { id: "l-cust", label: "Customer Community", externalUrl: "/partner/customer-community", order: 5, page: null, slug: null, icon: null },
            ]
        }
    ];

    return staticItems as any;
}

export async function getAllNavigationItems() {
    // For admin: fetch ALL items including inactive
    const items = await prisma.navigationItem.findMany({
        where: { parentId: null },
        orderBy: { order: "asc" },
        include: {
            children: {
                orderBy: { order: "asc" },
                include: {
                    page: { select: { id: true, slug: true, title: true } },
                },
            },
            page: { select: { id: true, slug: true, title: true } },
        },
    });
    return items;
}

export async function getNavigationItem(id: string) {
    return await prisma.navigationItem.findUnique({
        where: { id },
        include: {
            page: { select: { id: true, slug: true, title: true } },
        },
    });
}

export async function saveNavigationItem(data: {
    id?: string;
    label: string;
    slug?: string | null;
    externalUrl?: string | null;
    icon?: string;
    parentId?: string | null;
    pageId?: string | null;
    active?: boolean;
    visibilityFilter?: string | null;
}) {
    let savedItem;

    // Build parent relation update using connect/disconnect
    const parentUpdate = data.parentId === null || data.parentId === undefined
        ? { disconnect: true }
        : { connect: { id: data.parentId } };

    // Build page relation update using connect/disconnect
    const pageUpdate = data.pageId === null || data.pageId === undefined
        ? { disconnect: true }
        : { connect: { id: data.pageId } };

    if (data.id) {
        savedItem = await prisma.navigationItem.update({
            where: { id: data.id },
            data: {
                label: data.label,
                slug: data.slug,
                externalUrl: data.externalUrl,
                icon: data.icon,
                parent: data.parentId ? parentUpdate : undefined, // only update parent if changing
                page: pageUpdate,
                active: data.active,
                visibilityFilter: data.visibilityFilter,
            },
            include: {
                page: { select: { id: true, slug: true, title: true } },
                children: {
                    orderBy: { order: "asc" },
                    include: {
                        page: { select: { id: true, slug: true, title: true } },
                    },
                },
            },
        });
    } else {
        // Get max order for the given parent
        const last = await prisma.navigationItem.findFirst({
            where: { parentId: data.parentId ?? null },
            orderBy: { order: "desc" },
        });
        const order = (last?.order ?? -1) + 1;

        savedItem = await prisma.navigationItem.create({
            data: {
                label: data.label,
                slug: data.slug,
                externalUrl: data.externalUrl,
                icon: data.icon,
                parent: data.parentId ? { connect: { id: data.parentId } } : undefined,
                page: data.pageId ? { connect: { id: data.pageId } } : undefined,
                active: data.active ?? true,
                visibilityFilter: data.visibilityFilter,
                order,
            },
            include: {
                page: { select: { id: true, slug: true, title: true } },
                children: {
                    orderBy: { order: "asc" },
                    include: {
                        page: { select: { id: true, slug: true, title: true } },
                    },
                },
            },
        });
    }
    revalidatePath("/partner");
    revalidatePath("/admin/content");
    return savedItem;
}

export async function deleteNavigationItem(id: string) {
    // First delete all children
    await prisma.navigationItem.deleteMany({ where: { parentId: id } });
    // Then delete the item itself
    await prisma.navigationItem.delete({ where: { id } });
    revalidatePath("/partner");
    revalidatePath("/admin/content");
}

export async function reorderNavigationItems(items: { id: string; order: number }[]) {
    const transaction = items.map((item) =>
        prisma.navigationItem.update({
            where: { id: item.id },
            data: { order: item.order },
        })
    );
    await prisma.$transaction(transaction);
    revalidatePath("/partner");
    revalidatePath("/admin/content");
}

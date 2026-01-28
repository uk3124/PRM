"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Users, FileText, Settings, LogOut, Menu, X, ChevronDown, FileInput, BarChart, FileBarChart, Activity, Database, Building2, ShieldCheck, PieChart } from 'lucide-react';
import ImpersonationBanner from '@/components/impersonation/ImpersonationBanner';
import { signOutAction } from '@/app/actions/auth';
import PartnerNavigation from '@/components/layout/PartnerNavigation';
import AdminNavigation, { AdminNavItem } from '@/components/layout/AdminNavigation';
import ProfileDropdown from '@/components/layout/ProfileDropdown';
import { checkPermission } from '@/lib/permissions';

interface NavChild {
    id: string;
    label: string;
    slug: string | null;
    externalUrl: string | null;
    icon: string | null;
    order: number;
    page: { id: string; slug: string; title: string } | null;
}

interface NavItem {
    id: string;
    label: string;
    slug: string | null;
    externalUrl: string | null;
    icon: string | null;
    order: number;
    page: { id: string; slug: string; title: string } | null;
    children: NavChild[];
}

interface DashboardLayoutProps {
    children: React.ReactNode;
    role: 'ADMIN' | 'PARTNER';
    userName?: string;
    isImpersonating?: boolean;
    partnerEmail?: string;
    adminName?: string;

    navigationItems?: NavItem[];
    permissions?: string;
    userRole?: string;
}

export default function DashboardLayout({
    children,
    role,
    userName = "User",
    isImpersonating = false,
    partnerEmail = "",
    adminName = "",
    navigationItems = [],
    permissions = "",
    userRole = ""
}: DashboardLayoutProps) {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const pathname = usePathname();

    // Define the new grouped structure
    const adminNavStructure: AdminNavItem[] = [
        {
            label: 'Dashboard',
            href: '/admin/dashboard',
            icon: <LayoutDashboard size={18} />,
            permission: 'access:dashboard'
        },
        {
            label: 'Management',
            icon: <Users size={18} />,
            children: [
                { label: 'Internal Users', href: '/admin/users', icon: <Users size={16} />, permission: 'access:users' },
                { label: 'Partners', href: '/admin/partners', icon: <Building2 size={16} />, permission: 'access:users' },
            ]
        },
        {
            label: 'Content',
            icon: <FileText size={18} />,
            children: [
                { label: 'Pages & Menus', href: '/admin/content', icon: <FileText size={16} />, permission: 'access:content' },
                { label: 'Knowledge Base', href: '/admin/knowledge', icon: <Database size={16} />, permission: 'access:content' },
                { label: 'Forms', href: '/admin/forms', icon: <FileInput size={16} />, permission: 'access:forms' },
            ]
        },
        {
            label: 'Insights',
            icon: <PieChart size={18} />,
            children: [
                { label: 'Dashboards', href: '/admin/dashboards', icon: <BarChart size={16} />, permission: 'access:dashboards' },
                { label: 'Reports', href: '/admin/reports', icon: <FileBarChart size={16} />, permission: 'access:reports' },
                { label: 'Analytics', href: '/admin/analytics', icon: <Activity size={16} />, permission: 'access:audit' },
                { label: 'Audit Trail', href: '/admin/audit', icon: <ShieldCheck size={16} />, permission: 'access:audit' },
            ]
        },
        {
            label: 'Settings',
            href: '/admin/settings',
            icon: <Settings size={18} />,
            permission: 'access:settings'
        },
    ];

    // Filter links based on permissions
    // Note: If a group has no visible children, we should hide the group.
    const effectiveRole = userRole || (role === 'ADMIN' ? 'BUSINESS_ADMIN' : 'PARTNER_USER');

    const filterNavItems = (items: AdminNavItem[]): AdminNavItem[] => {
        return items.reduce((acc, item) => {
            // If item has a specific permission, check it
            if (item.permission && !checkPermission({ role: effectiveRole, permissions }, item.permission)) {
                return acc;
            }

            // If item has children, filter them recursively
            if (item.children) {
                const visibleChildren = filterNavItems(item.children);
                if (visibleChildren.length === 0) return acc;
                // Create a new object to avoid mutation
                acc.push({ ...item, children: visibleChildren });
            } else {
                acc.push(item);
            }

            return acc;
        }, [] as AdminNavItem[]);
    };

    const visibleAdminNav = filterNavItems(adminNavStructure);

    const getItemHref = (item: NavItem | NavChild): string => {
        if (item.externalUrl) return item.externalUrl;
        if (item.page?.slug) return `/partner/pages/${item.page.slug}`;
        if (item.slug) return `/partner/pages/${item.slug}`;
        return '#';
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
            {/* Impersonation Banner */}
            {isImpersonating && (
                <div className="fixed top-0 left-0 right-0 z-[60]">
                    <ImpersonationBanner
                        partnerName={userName}
                        partnerEmail={partnerEmail}
                        adminName={adminName}
                    />
                </div>
            )}

            {/* Top Navigation Bar */}
            <header className={`
                fixed left-0 right-0 z-50 bg-[#040E15] shadow-lg border-b-4 border-transparent transition-all duration-300
                ${isImpersonating ? 'top-[52px]' : 'top-0'}
            `} style={{ borderImage: "linear-gradient(90deg, #FFE000 0%, #00D98E 50%, #00BDD5 100%) 1" }}>
                <div className="container mx-auto px-6 h-20 flex items-center justify-between">
                    {/* Logo Area */}
                    <div className="flex items-center gap-8">
                        <Link href={role === 'ADMIN' ? '/admin/dashboard' : '/partner/dashboard'} className="flex items-center gap-4 group">
                            {/* Animated Heart Logo */}
                            <div className="relative w-10 h-10 flex items-center justify-center animate-pulse">
                                <img
                                    src="/assets/heart-logo.png"
                                    alt="Infoblox Heart"
                                    className="w-full h-full object-contain drop-shadow-[0_0_15px_rgba(0,189,213,0.5)]"
                                />
                            </div>
                            {/* Infoblox SVG Logo */}
                            <img
                                src="https://www.infoblox.com/wp-content/uploads/infoblox-logo-2.svg"
                                alt="Infoblox"
                                className="h-8 w-auto brightness-0 invert"
                            />
                        </Link>

                        {/* Desktop Navigation */}
                        {role === 'PARTNER' && navigationItems.length > 0 ? (
                            <PartnerNavigation items={navigationItems} />
                        ) : role === 'ADMIN' ? (
                            <AdminNavigation items={visibleAdminNav} />
                        ) : null}
                    </div>

                    {/* Right Side Actions */}
                    <div className="flex items-center gap-4">
                        {/* Mobile Menu Toggle */}
                        <button
                            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                            className="lg:hidden text-gray-400 hover:text-white p-2"
                        >
                            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                        </button>

                        {/* Profile Dropdown (Desktop) */}
                        <div className="hidden md:block">
                            <ProfileDropdown
                                userName={userName}
                                role={role === 'ADMIN' ? 'Administrator' : 'Partner'}
                            />
                        </div>
                    </div>
                </div>
            </header>

            {/* Mobile Menu Overlay */}
            <div className={`
                fixed inset-0 z-40 bg-[#040E15]/95 backdrop-blur-sm lg:hidden transition-all duration-300
                ${isMobileMenuOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'}
             `} style={{ top: isImpersonating ? '132px' : '80px' }}>
                <nav className="flex flex-col p-6 space-y-2 max-h-[calc(100vh-100px)] overflow-y-auto">
                    {role === 'PARTNER' && navigationItems.length > 0 ? (
                        // Partner Mobile Navigation
                        navigationItems.map((item) => (
                            <MobileNavItem
                                key={item.id}
                                item={item}
                                getItemHref={getItemHref}
                                onClose={() => setIsMobileMenuOpen(false)}
                            />
                        ))
                    ) : (
                        // Admin Mobile Navigation (Flattened for simplicity or nested?)
                        // Let's implement simple recursion for Admin Mobile
                        visibleAdminNav.map((item) => (
                            <AdminMobileNavItem
                                key={item.label}
                                item={item}
                                onClose={() => setIsMobileMenuOpen(false)}
                            />
                        ))
                    )}

                    {/* Mobile Logout */}
                    <form action={signOutAction} className="mt-4">
                        <button
                            type="submit"
                            className="flex items-center w-full px-6 py-4 text-lg font-bold text-red-500 hover:bg-red-500/10 rounded-2xl"
                        >
                            <LogOut size={20} className="mr-4" />
                            Sign Out
                        </button>
                    </form>
                </nav>
            </div>

            {/* Main Content */}
            <main className={`
                flex-1 w-full pt-28 pb-12 px-4 md:px-8 transition-all duration-300
                ${isImpersonating ? 'mt-[52px]' : 'mt-0'}
            `}>
                <div className="max-w-[1600px] mx-auto">
                    {children}
                </div>
            </main>
        </div>
    );
}

// Mobile Navigation Components

function MobileNavItem({
    item,
    getItemHref,
    onClose
}: {
    item: NavItem;
    getItemHref: (item: NavChild | NavItem) => string;
    onClose: () => void;
}) {
    const [isExpanded, setIsExpanded] = useState(false);
    const hasChildren = item.children && item.children.length > 0;

    if (hasChildren) {
        return (
            <div>
                <button
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="flex items-center justify-between w-full px-6 py-4 text-lg font-bold text-gray-400 hover:text-white hover:bg-white/10 rounded-2xl transition-all"
                >
                    {item.label}
                    <ChevronDown size={20} className={`transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                </button>
                {isExpanded && (
                    <div className="ml-4 mt-1 space-y-1 border-l-2 border-[#00BDD5]/30 pl-4">
                        {item.children.map((child) => (
                            <Link
                                key={child.id}
                                href={getItemHref(child)}
                                onClick={onClose}
                                className="block px-4 py-3 text-base text-gray-400 hover:text-white hover:bg-white/5 rounded-xl transition-all"
                            >
                                {child.label}
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        );
    }

    return (
        <Link
            href={getItemHref(item)}
            onClick={onClose}
            className="flex items-center px-6 py-4 text-lg font-bold text-gray-400 hover:text-white hover:bg-white/10 rounded-2xl transition-all"
        >
            {item.label}
        </Link>
    );
}

function AdminMobileNavItem({ item, onClose }: { item: AdminNavItem; onClose: () => void }) {
    const [isExpanded, setIsExpanded] = useState(false);
    const hasChildren = item.children && item.children.length > 0;
    const pathname = usePathname();
    const isActive = item.href === pathname || (item.children?.some(c => c.href === pathname) ?? false);

    if (hasChildren) {
        return (
            <div>
                <button
                    onClick={() => setIsExpanded(!isExpanded)}
                    className={`
                        flex items-center justify-between w-full px-6 py-4 text-lg font-bold rounded-2xl transition-all
                        ${isActive ? 'text-white' : 'text-gray-400 hover:text-white hover:bg-white/10'}
                    `}
                >
                    <span className="flex items-center gap-4">
                        {item.icon}
                        {item.label}
                    </span>
                    <ChevronDown size={20} className={`transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                </button>
                {isExpanded && (
                    <div className="ml-4 mt-1 space-y-1 border-l-2 border-[#00BDD5]/30 pl-4">
                        {item.children!.map((child) => (
                            <Link
                                key={child.label}
                                href={child.href || "#"}
                                onClick={onClose}
                                className={`
                                    flex items-center gap-3 px-4 py-3 text-base rounded-xl transition-all
                                    ${pathname === child.href ? 'text-[#00BDD5] bg-white/5' : 'text-gray-400 hover:text-white hover:bg-white/5'}
                                `}
                            >
                                {child.icon && React.cloneElement(child.icon as React.ReactElement<any>, { size: 16 })}
                                {child.label}
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        );
    }

    return (
        <Link
            href={item.href || "#"}
            onClick={onClose}
            className={`
                flex items-center px-6 py-4 text-lg font-bold rounded-2xl transition-all
                ${item.href === pathname ? 'bg-[#00BDD5] text-[#040E15]' : 'text-gray-400 hover:text-white hover:bg-white/10'}
            `}
        >
            <span className="mr-4">{item.icon}</span>
            {item.label}
        </Link>
    );
}

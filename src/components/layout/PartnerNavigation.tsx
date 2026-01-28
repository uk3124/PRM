"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";

interface NavChild {
    id: string;
    label: string;
    slug: string | null;
    externalUrl: string | null;
    icon: string | null;
    order: number;
    description?: string | null;
    page: { id: string; slug: string; title: string } | null;
}

interface NavItem {
    id: string;
    label: string;
    slug: string | null;
    externalUrl: string | null;
    icon: string | null;
    order: number;
    description?: string | null;
    page: { id: string; slug: string; title: string } | null;
    children: NavChild[];
}

interface PartnerNavigationProps {
    items: NavItem[];
}

export default function PartnerNavigation({ items }: PartnerNavigationProps) {
    const pathname = usePathname();
    const [openDropdown, setOpenDropdown] = useState<string | null>(null);
    const dropdownTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    // Clear timeout on unmount
    useEffect(() => {
        return () => {
            if (dropdownTimeoutRef.current) {
                clearTimeout(dropdownTimeoutRef.current);
            }
        };
    }, []);

    const handleMouseEnter = (itemId: string) => {
        if (dropdownTimeoutRef.current) {
            clearTimeout(dropdownTimeoutRef.current);
        }
        setOpenDropdown(itemId);
    };

    const handleMouseLeave = () => {
        dropdownTimeoutRef.current = setTimeout(() => {
            setOpenDropdown(null);
        }, 150);
    };

    const getItemHref = (item: NavChild | NavItem): string => {
        if (item.externalUrl) {
            return item.externalUrl;
        }
        if (item.page?.slug) {
            return `/partner/${item.page.slug}`;
        }
        if (item.slug) {
            return `/partner/${item.slug}`;
        }
        return "#";
    };

    const isExternal = (item: NavChild | NavItem): boolean => {
        return !!item.externalUrl;
    };

    const isActive = (item: NavChild | NavItem): boolean => {
        const href = getItemHref(item);
        if (href === "#") return false;
        return pathname === href || pathname.startsWith(href + "/");
    };

    // Calculate number of columns based on children count
    const getGridCols = (childCount: number): string => {
        if (childCount <= 3) return "grid-cols-1";
        if (childCount <= 6) return "grid-cols-2";
        return "grid-cols-3";
    };

    return (
        <nav className="hidden lg:flex items-center space-x-1">
            {items.map((item) => {
                const hasChildren = item.children && item.children.length > 0;
                const itemHref = getItemHref(item);
                const itemIsActive = isActive(item) || item.children?.some(c => isActive(c));

                return (
                    <div
                        key={item.id}
                        className="relative"
                        onMouseEnter={() => hasChildren && handleMouseEnter(item.id)}
                        onMouseLeave={handleMouseLeave}
                    >
                        {/* Main Nav Item */}
                        {hasChildren ? (
                            <button
                                className={`
                                    flex items-center px-4 py-2.5 text-sm font-semibold transition-all duration-300
                                    ${itemIsActive
                                        ? 'text-[#12C2D3]'
                                        : 'text-white hover:text-[#12C2D3]'}
                                `}
                            >
                                {item.label}
                                <ChevronDown
                                    size={14}
                                    className={`ml-1.5 transition-transform duration-200 ${openDropdown === item.id ? 'rotate-180' : ''}`}
                                />
                            </button>
                        ) : (
                            <Link
                                href={itemHref}
                                target={isExternal(item) ? "_blank" : undefined}
                                rel={isExternal(item) ? "noopener noreferrer" : undefined}
                                className={`
                                    flex items-center px-4 py-2.5 text-sm font-semibold transition-all duration-300
                                    ${itemIsActive
                                        ? 'text-[#12C2D3]'
                                        : 'text-white hover:text-[#12C2D3]'}
                                `}
                            >
                                {item.label}
                            </Link>
                        )}

                        {/* Active indicator bar */}
                        {itemIsActive && (
                            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-[#12C2D3] rounded-full" />
                        )}

                        {/* Mega Menu Dropdown */}
                        {hasChildren && openDropdown === item.id && (
                            <div
                                className="absolute top-full left-1/2 -translate-x-1/2 mt-2 bg-white rounded-lg shadow-[0_10px_40px_rgba(0,0,0,0.15)] z-50 animate-fadeIn overflow-hidden"
                                style={{ minWidth: item.children.length > 3 ? '600px' : '280px' }}
                                onMouseEnter={() => handleMouseEnter(item.id)}
                                onMouseLeave={handleMouseLeave}
                            >
                                {/* Teal accent bar at top */}
                                <div className="h-1 bg-gradient-to-r from-[#12C2D3] to-[#00E5B0]" />

                                <div className="p-6">
                                    {/* Grid layout for menu items - Infoblox style */}
                                    <div className={`grid ${getGridCols(item.children.length)} gap-x-8 gap-y-4`}>
                                        {item.children.map((child) => (
                                            <Link
                                                key={child.id}
                                                href={getItemHref(child)}
                                                target={isExternal(child) ? "_blank" : undefined}
                                                rel={isExternal(child) ? "noopener noreferrer" : undefined}
                                                className="group block py-2 transition-colors duration-200"
                                            >
                                                <h4 className={`
                                                    text-[15px] font-bold leading-tight transition-colors duration-200
                                                    ${isActive(child)
                                                        ? 'text-[#12C2D3]'
                                                        : 'text-[#101820] group-hover:text-[#12C2D3]'}
                                                `}>
                                                    {child.label}
                                                </h4>
                                                {child.description && (
                                                    <p className="mt-1 text-[13px] text-[#666666] leading-relaxed">
                                                        {child.description}
                                                    </p>
                                                )}
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                );
            })}
        </nav>
    );
}

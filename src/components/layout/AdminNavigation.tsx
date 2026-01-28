"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";

export interface AdminNavItem {
    label: string;
    href?: string;
    icon?: React.ReactNode;
    permission?: string;
    children?: AdminNavItem[];
}

interface AdminNavigationProps {
    items: AdminNavItem[];
}

export default function AdminNavigation({ items }: AdminNavigationProps) {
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

    const handleMouseEnter = (label: string) => {
        if (dropdownTimeoutRef.current) {
            clearTimeout(dropdownTimeoutRef.current);
        }
        setOpenDropdown(label);
    };

    const handleMouseLeave = () => {
        dropdownTimeoutRef.current = setTimeout(() => {
            setOpenDropdown(null);
        }, 150);
    };

    const isActive = (item: AdminNavItem): boolean => {
        if (item.href) {
            return pathname === item.href || pathname.startsWith(item.href + "/");
        }
        return item.children?.some(child => child.href && (pathname === child.href || pathname.startsWith(child.href + "/"))) ?? false;
    };

    return (
        <nav className="hidden lg:flex items-center space-x-1">
            {items.map((item) => {
                const hasChildren = item.children && item.children.length > 0;
                const itemIsActive = isActive(item);

                return (
                    <div
                        key={item.label}
                        className="relative"
                        onMouseEnter={() => hasChildren && handleMouseEnter(item.label)}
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
                                {item.icon && <span className="mr-2">{item.icon}</span>}
                                {item.label}
                                <ChevronDown
                                    size={14}
                                    className={`ml-1.5 transition-transform duration-200 ${openDropdown === item.label ? 'rotate-180' : ''}`}
                                />
                            </button>
                        ) : (
                            <Link
                                href={item.href || "#"}
                                className={`
                                    flex items-center px-4 py-2.5 text-sm font-semibold transition-all duration-300
                                    ${itemIsActive
                                        ? 'text-[#12C2D3]'
                                        : 'text-white hover:text-[#12C2D3]'}
                                `}
                            >
                                {item.icon && <span className="mr-2">{item.icon}</span>}
                                {item.label}
                            </Link>
                        )}

                        {/* Active indicator bar */}
                        {itemIsActive && (
                            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-[#12C2D3] rounded-full" />
                        )}

                        {/* Dropdown */}
                        {hasChildren && openDropdown === item.label && (
                            <div
                                className="absolute top-full left-1/2 -translate-x-1/2 mt-2 bg-white rounded-lg shadow-[0_10px_40px_rgba(0,0,0,0.15)] z-50 animate-fadeIn overflow-hidden w-[240px]"
                                onMouseEnter={() => handleMouseEnter(item.label)}
                                onMouseLeave={handleMouseLeave}
                            >
                                {/* Teal accent bar at top */}
                                <div className="h-1 bg-gradient-to-r from-[#12C2D3] to-[#00E5B0]" />

                                <div className="p-4 flex flex-col gap-1">
                                    {item.children!.map((child) => (
                                        <Link
                                            key={child.label}
                                            href={child.href || "#"}
                                            className="group block px-3 py-2 rounded-md hover:bg-zinc-50 transition-colors duration-200"
                                        >
                                            <div className="flex items-center gap-3">
                                                {child.icon && (
                                                    <span className={`text-zinc-400 group-hover:text-[#12C2D3] transition-colors`}>
                                                        {child.icon}
                                                    </span>
                                                )}
                                                <span className={`
                                                    text-[14px] font-medium transition-colors duration-200
                                                    ${child.href && pathname === child.href
                                                        ? 'text-[#12C2D3]'
                                                        : 'text-[#101820] group-hover:text-[#12C2D3]'}
                                                `}>
                                                    {child.label}
                                                </span>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                );
            })}
        </nav>
    );
}

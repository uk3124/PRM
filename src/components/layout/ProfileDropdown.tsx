"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { ChevronDown, Home, Bell, User, Settings, LogOut } from "lucide-react";
import { signOutAction } from "@/app/actions/auth";

interface ProfileDropdownProps {
    userName: string;
    role: string;
}

export default function ProfileDropdown({ userName, role }: ProfileDropdownProps) {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Close dropdown when clicking outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const dashboardLink = (role === 'DEV_ADMIN' || role === 'BUSINESS_ADMIN' || role === 'Administrator') ? "/admin/dashboard" : "/partner/dashboard";
    const profileLink = (role === 'DEV_ADMIN' || role === 'BUSINESS_ADMIN' || role === 'Administrator') ? "/admin/settings?tab=general" : "/partner/profile";
    const accountLink = (role === 'DEV_ADMIN' || role === 'BUSINESS_ADMIN' || role === 'Administrator') ? "/admin/settings?tab=security" : "/partner/account";

    const menuItems = [
        { label: "Home", href: dashboardLink, icon: Home },
        { label: "My Notifications", href: "/partner/notifications", icon: Bell },
        { label: "My Profile", href: profileLink, icon: User },
        { label: "My Account", href: accountLink, icon: Settings },
    ];

    return (
        <div className="relative" ref={dropdownRef}>
            {/* Trigger Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center space-x-3 text-sm bg-[#0B1620] px-4 py-2 rounded-full border border-gray-800 hover:border-[#00BDD5] transition-colors cursor-pointer group focus:outline-none"
            >
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#00BDD5] to-[#00D98E] flex items-center justify-center text-[#040E15] font-bold shadow-lg">
                    {userName.charAt(0).toUpperCase()}
                </div>
                <div className="flex flex-col text-left">
                    <span className="font-bold text-white group-hover:text-[#00BDD5] transition-colors">
                        {userName}
                    </span>
                    <span className="text-[10px] uppercase tracking-wider text-gray-500 font-bold">
                        {role}
                    </span>
                </div>
                <ChevronDown
                    size={14}
                    className={`text-gray-500 group-hover:text-[#00BDD5] transition-all ml-1 ${isOpen ? 'rotate-180' : ''}`}
                />
            </button>

            {/* Dropdown Menu */}
            {isOpen && (
                <div className="absolute right-0 top-full mt-3 py-2 bg-[#0B1620] rounded-xl border border-gray-800 shadow-2xl min-w-[220px] z-50 animate-fadeIn">
                    {/* Dropdown Arrow */}
                    <div className="absolute -top-2 right-6 w-4 h-4 bg-[#0B1620] border-l border-t border-gray-800 transform rotate-45" />

                    {/* User Info Header */}
                    <div className="px-4 py-3 border-b border-gray-800/50">
                        <div className="font-bold text-white">{userName}</div>
                        <div className="text-xs text-gray-500">{role}</div>
                    </div>

                    {/* Menu Items */}
                    <div className="py-2 relative z-10">
                        {menuItems.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setIsOpen(false)}
                                className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-400 hover:text-white hover:bg-white/5 transition-all duration-200"
                            >
                                <item.icon size={16} className="text-[#00BDD5]" />
                                {item.label}
                            </Link>
                        ))}
                    </div>

                    {/* Logout */}
                    <div className="border-t border-gray-800/50 pt-2">
                        <form action={signOutAction}>
                            <button
                                type="submit"
                                className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all duration-200"
                            >
                                <LogOut size={16} />
                                Logout
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

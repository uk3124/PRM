"use client";

import { useState } from "react";
import BannerManager from "@/components/admin/content/BannerManager";
import WidgetManager from "@/components/admin/content/WidgetManager";
import PageManager from "@/components/admin/content/PageManager";
import NavigationManager from "@/components/admin/content/NavigationManager";
import { LayoutTemplate, Images, Component, Menu } from "lucide-react";

interface ContentTabsClientProps {
    banners: any[];
    widgets: any[];
    pages: any[];
    navigationItems?: any[];
}

export default function ContentTabsClient({ banners, widgets, pages, navigationItems = [] }: ContentTabsClientProps) {
    const [activeTab, setActiveTab] = useState("banners");

    return (
        <div>
            <div className="flex space-x-1 bg-gray-800 p-1 rounded-lg mb-6 w-fit border border-gray-700">
                <button
                    onClick={() => setActiveTab("banners")}
                    className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === "banners"
                        ? "bg-[#00A4D9] text-white shadow-sm"
                        : "text-gray-400 hover:text-white hover:bg-gray-700"
                        }`}
                >
                    <Images size={16} />
                    Hero Banners
                </button>
                <button
                    onClick={() => setActiveTab("widgets")}
                    className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === "widgets"
                        ? "bg-[#00A4D9] text-white shadow-sm"
                        : "text-gray-400 hover:text-white hover:bg-gray-700"
                        }`}
                >
                    <Component size={16} />
                    Widgets
                </button>
                <button
                    onClick={() => setActiveTab("pages")}
                    className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === "pages"
                        ? "bg-[#00A4D9] text-white shadow-sm"
                        : "text-gray-400 hover:text-white hover:bg-gray-700"
                        }`}
                >
                    <LayoutTemplate size={16} />
                    Pages
                </button>
                <button
                    onClick={() => setActiveTab("navigation")}
                    className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === "navigation"
                        ? "bg-[#00A4D9] text-white shadow-sm"
                        : "text-gray-400 hover:text-white hover:bg-gray-700"
                        }`}
                >
                    <Menu size={16} />
                    Navigation
                </button>
            </div>

            <div className="mt-4">
                {activeTab === "banners" && (
                    <div className="animate-fadeIn">
                        <BannerManager initialBanners={banners} />
                    </div>
                )}
                {activeTab === "widgets" && (
                    <div className="animate-fadeIn">
                        <WidgetManager initialWidgets={widgets} />
                    </div>
                )}
                {activeTab === "pages" && (
                    <div className="animate-fadeIn">
                        <PageManager initialPages={pages} />
                    </div>
                )}
                {activeTab === "navigation" && (
                    <div className="animate-fadeIn">
                        <NavigationManager initialItems={navigationItems} pages={pages} />
                    </div>
                )}
            </div>
        </div>
    );
}

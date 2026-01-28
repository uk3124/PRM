"use client";

import { useEffect, useCallback } from "react";
import { usePathname } from "next/navigation";
import { trackEvent } from "@/app/actions/analytics";

export function useAnalytics() {
    const pathname = usePathname();

    // Track PageView on route change
    useEffect(() => {
        if (pathname) {
            trackEvent(pathname, "PAGE_VIEW");
        }
    }, [pathname]);

    const track = useCallback(async (action: string, metadata: any = {}) => {
        await trackEvent(pathname, action, metadata);
    }, [pathname]);

    return { track };
}

'use client'

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, Suspense } from "react";
import { trackEvent } from "@/app/actions/analytics";

function AnalyticsTracker() {
    const pathname = usePathname();
    const searchParams = useSearchParams();

    useEffect(() => {
        // Debounce or just log immediately? 
        // For simple page views, logging immediately is fine.
        const url = `${pathname}${searchParams.toString() ? `?${searchParams.toString()}` : ""}`;
        trackEvent(url, "PAGE_VIEW", {});
    }, [pathname, searchParams]);

    return null;
}

export function AnalyticsProvider({ children }: { children: React.ReactNode }) {
    return (
        <>
            <Suspense fallback={null}>
                <AnalyticsTracker />
            </Suspense>
            {children}
        </>
    );
}

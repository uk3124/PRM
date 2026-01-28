import { getEffectiveSession } from "@/lib/session";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import HeroCarousel from "@/components/portal/HeroCarousel";
import QuickActions from "@/components/portal/QuickActions";
import WidgetGrid from "@/components/portal/WidgetGrid";
import { getNavigationItems } from "@/app/actions/content";

export default async function PartnerDashboard() {
    const session = await getEffectiveSession();

    if (!session) {
        redirect("/login");
    }

    // Determine role for layout
    const role = session.isImpersonating ? 'PARTNER' : (session.user.role === 'PARTNER_USER' ? 'PARTNER' : 'ADMIN');

    // Get partner profile for visibility filtering
    const partnerProfile = await prisma.partnerProfile.findUnique({
        where: { userId: session.user.id },
    });

    // Build user context for visibility filtering
    const userContext = {
        role: session.user.role || 'PARTNER_USER',
        tier: partnerProfile?.tier || 'Registered',
        region: partnerProfile?.region || '',
        partnerType: partnerProfile?.partnerType || '',
    };

    // Fetch portal content and navigation (with visibility filtering)
    const [carouselSlidesRaw, quickActionsRaw, widgetsRaw, dealForm, navigationItems] = await Promise.all([
        prisma.carouselSlide.findMany({
            where: { active: true },
            orderBy: { order: 'asc' },
        }),
        prisma.quickAction.findMany({
            where: { active: true },
            orderBy: { order: 'asc' },
        }),
        prisma.portalWidget.findMany({
            where: { active: true },
            orderBy: { order: 'asc' },
        }),
        prisma.form.findFirst({
            where: {
                title: { contains: 'Deal Registration' },
                status: 'PUBLISHED',
            }
        }),
        getNavigationItems(userContext),
    ]);

    // Map to convert null to undefined for component compatibility
    const carouselSlides = carouselSlidesRaw.map(slide => ({
        ...slide,
        subtitle: slide.subtitle ?? undefined,
        description: slide.description ?? undefined,
        ctaText: slide.ctaText ?? undefined,
        ctaLink: (slide.ctaLink && slide.ctaLink.includes('register-deal'))
            ? (dealForm ? `/partner/forms/${dealForm.id}` : '#')
            : (slide.ctaLink ?? undefined),
        imageUrl: slide.imageUrl && !slide.imageUrl.includes('placeholder') ? slide.imageUrl :
            [
                "https://images.unsplash.com/photo-1558494949-efdeb6f98078?q=80&w=2548&auto=format&fit=crop",
                "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=2670&auto=format&fit=crop",
                "https://images.unsplash.com/photo-1563986768609-322da13575f3?q=80&w=1470&auto=format&fit=crop"
            ][parseInt(slide.id) % 3] || "https://images.unsplash.com/photo-1558494949-efdeb6f98078?q=80&w=2548&auto=format&fit=crop"
    }));

    const quickActions = quickActionsRaw.map(action => ({
        ...action,
        icon: action.icon ?? undefined,
        linkUrl: ((action.title.includes('Deal') || action.title.includes('Reg')) && dealForm && !action.linkUrl.includes('forms'))
            ? `/partner/forms/${dealForm.id}`
            : action.linkUrl
    }));

    const widgets = widgetsRaw.map(widget => ({
        ...widget,
        description: widget.description ?? undefined,
        imageUrl: widget.imageUrl ?? undefined,
        category: widget.category ?? undefined,
    }));

    return (
        <div className="max-w-[1600px] mx-auto space-y-20 pb-20">
            {/* Hero Carousel */}
            <HeroCarousel slides={carouselSlides} />

            {/* Quick Action Buttons */}
            <QuickActions actions={quickActions} />

            {/* Scrolling Announcement Banner */}
            <div className="container mx-auto px-4">
                <div className="bg-gradient-to-r from-[#FFE000] via-[#00D98E] to-[#00BDD5] py-4 rounded-full shadow-[0_4px_20px_rgba(0,189,213,0.3)] border border-white/20 relative overflow-hidden group pl-4 pr-10">
                    <div className="absolute inset-0 bg-white/20 group-hover:bg-white/30 transition-colors"></div>
                    <div className="animate-marquee whitespace-nowrap relative z-10 flex items-center">
                        <span className="text-[#040E15] font-extrabold text-base tracking-wide flex items-center gap-4">
                            <span className="bg-[#040E15] text-[#FFE000] px-3 py-1 rounded-full text-xs shrink-0">NEW</span>
                            <span className="truncate">Infoblox Threat Defense™ Migration! Check out all of the campaign assets here. If you have any questions, please feel free to reach out to your Channel Account Manager.</span>
                        </span>
                    </div>
                </div>
            </div>

            {/* Resource Widgets Grid */}
            <div>
                <div className="container mx-auto px-4 mb-8">
                    <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-[#040E15] to-[#00BDD5]">
                        Featured Resources
                    </h2>
                </div>
                <WidgetGrid widgets={widgets} />
            </div>
        </div>
    );
}

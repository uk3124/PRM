import { getBanner, getWidget } from "@/app/actions/content";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

async function WidgetCard({ id }: { id: string }) {
    const widget = await getWidget(id);
    if (!widget || !widget.active) return null;

    return (
        <a
            href={widget.linkUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="block group bg-white rounded-xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-md transition-all h-full"
        >
            <div className="aspect-video relative overflow-hidden bg-gray-100">
                {widget.imageUrl ? (
                    <Image
                        src={widget.imageUrl}
                        alt={widget.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-50 text-gray-400">
                        No Image
                    </div>
                )}
                {widget.category && (
                    <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-semibold text-[#0B161E] shadow-sm">
                        {widget.category}
                    </span>
                )}
            </div>
            <div className="p-5">
                <h3 className="font-bold text-lg text-[#0B161E] mb-2 group-hover:text-[#00A4D9] transition-colors line-clamp-1">
                    {widget.title}
                </h3>
                {widget.description && (
                    <p className="text-gray-600 text-sm line-clamp-2 mb-4">
                        {widget.description}
                    </p>
                )}
                <div className="flex items-center text-[#00A4D9] font-semibold text-sm mt-auto">
                    Learn more <ArrowRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform" />
                </div>
            </div>
        </a>
    );
}

async function BannerCard({ id }: { id: string }) {
    const banner = await getBanner(id);
    if (!banner || !banner.active) return null;

    return (
        <div className="relative rounded-2xl overflow-hidden min-h-[300px] flex items-center shadow-2xl my-6">
            <Image
                src={banner.imageUrl}
                alt={banner.title}
                fill
                priority
                className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#040E15]/90 via-[#040E15]/60 to-transparent" />

            <div className="relative z-10 p-8 md:p-12 max-w-2xl">
                {banner.subtitle && (
                    <span className="inline-block px-3 py-1 mb-4 rounded-full bg-[#00A4D9]/20 text-[#00A4D9] text-sm font-semibold border border-[#00A4D9]/30 backdrop-blur-sm">
                        {banner.subtitle}
                    </span>
                )}
                <h2 className="text-3xl md:text-5xl font-bold text-white mb-6 leading-tight">
                    {banner.title}
                </h2>
                {banner.description && (
                    <p className="text-lg text-gray-300 mb-8 leading-relaxed max-w-xl">
                        {banner.description}
                    </p>
                )}
                {banner.ctaLink && (
                    <Link
                        href={banner.ctaLink}
                        className="inline-flex items-center gap-2 px-8 py-4 bg-[#00A4D9] hover:bg-[#008cb9] text-white rounded-full font-semibold transition-all shadow-lg shadow-[#00A4D9]/25 hover:shadow-[#00A4D9]/40 hover:-translate-y-0.5"
                    >
                        {banner.ctaText || "Learn More"}
                        <ArrowRight size={20} />
                    </Link>
                )}
            </div>
        </div>
    );
}

export async function ContentParser({ content }: { content: string }) {
    if (!content) return null;

    // Split content by shortcodes
    // Regex matches [widget:ID] or [banner:ID]
    const regex = /(\[(?:widget|banner):[^\]]+\])/g;
    const parts = content.split(regex);

    return (
        <div className="space-y-4">
            {parts.map((part, index) => {
                const widgetMatch = part.match(/^\[widget:(.+)\]$/);
                const bannerMatch = part.match(/^\[banner:(.+)\]$/);

                if (widgetMatch) {
                    const id = widgetMatch[1];
                    return (
                        <div key={index} className="not-prose max-w-sm mx-auto my-6">

                            <WidgetCard id={id} />
                        </div>
                    );
                }

                if (bannerMatch) {
                    const id = bannerMatch[1];
                    return (
                        <div key={index} className="not-prose">

                            <BannerCard id={id} />
                        </div>
                    );
                }

                // Regular HTML content
                return (
                    <div
                        key={index}
                        dangerouslySetInnerHTML={{ __html: part }}
                        className="inline" // Try to keep flow? Or just div
                    />
                );
            })}
        </div>
    );
}

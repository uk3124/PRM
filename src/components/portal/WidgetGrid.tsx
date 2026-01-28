import Link from "next/link";
import Image from "next/image";

interface Widget {
    id: string;
    title: string;
    description?: string;
    imageUrl?: string;
    linkUrl: string;
    category?: string;
}

interface WidgetGridProps {
    widgets: Widget[];
}

export default function WidgetGrid({ widgets }: WidgetGridProps) {
    if (widgets.length === 0) {
        return null;
    }

    return (
        <div className="container mx-auto px-4 py-12">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {widgets.map((widget) => (
                    <Link
                        key={widget.id}
                        href={widget.linkUrl}
                        className="group bg-white rounded-[24px] overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.05)] hover:shadow-[0_12px_40px_rgba(0,0,0,0.12)] transition-all duration-300 hover:-translate-y-2 relative flex flex-col h-full"
                    >
                        {/* Gradient Top Line */}
                        {widget.category && (
                            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#FFE000] via-[#00D98E] to-[#00BDD5] z-10"></div>
                        )}

                        {widget.imageUrl && (
                            <div className="relative h-48 bg-[#040E15] overflow-hidden">
                                <Image
                                    src={widget.imageUrl}
                                    alt={widget.title}
                                    fill
                                    className="object-cover group-hover:scale-110 transition-transform duration-500"
                                />
                                {/* Overlay gradient for better text readability if we needed it, but here just style */}
                                <div className="absolute inset-0 bg-gradient-to-t from-[#040E15]/50 to-transparent"></div>
                            </div>
                        )}
                        <div className="p-8 flex-1 flex flex-col">
                            {widget.category && (
                                <div className="mb-4">
                                    <span className="px-3 py-1 bg-[#00BDD5]/10 text-[#008C9E] text-xs font-extrabold uppercase tracking-widest rounded-full">
                                        {widget.category}
                                    </span>
                                </div>
                            )}
                            <h3 className="font-bold text-xl text-[#040E15] mb-3 group-hover:text-[#00BDD5] transition-colors leading-tight">
                                {widget.title}
                            </h3>
                            {widget.description && (
                                <p className="text-sm text-gray-500 line-clamp-3 leading-relaxed mb-4 flex-1">
                                    {widget.description}
                                </p>
                            )}

                            <div className="mt-auto pt-4 flex items-center text-[#00BDD5] font-bold text-sm uppercase tracking-wide group-hover:gap-2 transition-all">
                                <span>Learn More</span>
                                <svg className="w-4 h-4 ml-1 transform group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                                </svg>
                            </div>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    );
}

"use client";

import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/Button";

interface CarouselSlide {
    id: string;
    title: string;
    subtitle?: string;
    description?: string;
    imageUrl: string;
    ctaText?: string;
    ctaLink?: string;
}

interface HeroCarouselProps {
    slides: CarouselSlide[];
}

export default function HeroCarousel({ slides }: HeroCarouselProps) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isAutoPlaying, setIsAutoPlaying] = useState(true);

    // Auto-play functionality
    useEffect(() => {
        if (!isAutoPlaying || slides.length <= 1) return;

        const interval = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % slides.length);
        }, 5000); // Change slide every 5 seconds

        return () => clearInterval(interval);
    }, [isAutoPlaying, slides.length]);

    const goToPrevious = () => {
        setIsAutoPlaying(false);
        setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
    };

    const goToNext = () => {
        setIsAutoPlaying(false);
        setCurrentIndex((prev) => (prev + 1) % slides.length);
    };

    const goToSlide = (index: number) => {
        setIsAutoPlaying(false);
        setCurrentIndex(index);
    };

    if (slides.length === 0) {
        return null;
    }

    const currentSlide = slides[currentIndex];

    return (
        <div className="relative w-full bg-[#040E15] overflow-hidden rounded-3xl shadow-2xl border-t-4 border-transparent" style={{ borderImage: "linear-gradient(90deg, #FFE000 0%, #00D98E 50%, #00BDD5 100%) 1" }}>
            <div className="container mx-auto px-4 h-full relative group">
                <div className="relative h-[400px] md:h-[500px] flex items-center justify-between">
                    {/* Left Arrow - Positioned absolutely left with consistent spacing */}
                    {slides.length > 1 && (
                        <button
                            onClick={goToPrevious}
                            className="absolute left-4 md:left-8 z-20 w-12 h-12 md:w-14 md:h-14 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 rounded-full flex items-center justify-center text-white transition-all hover:scale-110 group-hover:opacity-100 opacity-0 md:opacity-100"
                            aria-label="Previous slide"
                        >
                            <ChevronLeft className="w-6 h-6 md:w-8 md:h-8" />
                        </button>
                    )}

                    {/* Content Container - Added padding to prevent overlap with arrows */}
                    <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-12 items-center px-12 md:px-24 h-full">
                        {/* Text Content */}
                        <div className="text-white space-y-6 z-10 animate-fadeIn">
                            <h1 className="text-4xl md:text-5xl lg:text-7xl font-extrabold leading-tight tracking-tight">
                                {currentSlide.title}
                            </h1>
                            {currentSlide.subtitle && (
                                <p className="text-xl md:text-2xl text-[#00BDD5] font-bold tracking-wide">
                                    {currentSlide.subtitle}
                                </p>
                            )}
                            {currentSlide.description && (
                                <p className="text-lg text-gray-300 max-w-lg leading-relaxed font-medium">
                                    {currentSlide.description}
                                </p>
                            )}
                            {currentSlide.ctaText && currentSlide.ctaLink && (
                                <div className="pt-6">
                                    <div className="flex gap-4 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-300 fill-mode-forwards opacity-0" style={{ animationDelay: '400ms' }}>
                                        <Link href={currentSlide.ctaLink}>
                                            <Button
                                                size="lg"
                                                rightIcon={<ArrowRight size={20} />}
                                                className="font-extrabold uppercase tracking-wider shadow-[0_0_20px_rgba(0,189,213,0.4)] hover:shadow-[0_0_30px_rgba(0,189,213,0.6)] px-8 py-4 h-auto"
                                            >
                                                {currentSlide.ctaText}
                                            </Button>
                                        </Link>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Image */}
                        <div className="relative h-64 md:h-[400px] w-full flex items-center justify-center">
                            <div className="relative w-full h-full rounded-2xl overflow-hidden shadow-2xl transform group-hover:scale-[1.02] transition-transform duration-500">
                                {/* Using a gradient overlay for better text readability if image fails */}
                                <div className="absolute inset-0 bg-gradient-to-t from-[#040E15] via-transparent to-transparent z-10"></div>
                                <Image
                                    src={currentSlide.imageUrl || "/assets/placeholder-hero.jpg"}
                                    alt={currentSlide.title}
                                    fill
                                    className="object-cover"
                                    priority
                                    onError={(e) => {
                                        // Fallback logic if needed, though Next.js Image handles this poorly client-side without a wrapper.
                                        // We'll rely on the slide data having valid URLs or the default above.
                                    }}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Right Arrow */}
                    {slides.length > 1 && (
                        <button
                            onClick={goToNext}
                            className="absolute right-4 md:right-8 z-20 w-12 h-12 md:w-14 md:h-14 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 rounded-full flex items-center justify-center text-white transition-all hover:scale-110 group-hover:opacity-100 opacity-0 md:opacity-100"
                            aria-label="Next slide"
                        >
                            <ChevronRight className="w-6 h-6 md:w-8 md:h-8" />
                        </button>
                    )}
                </div>

                {/* Dots Navigation - Moved lower and styled better */}
                {slides.length > 1 && (
                    <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex space-x-3 z-20">
                        {slides.map((_, index) => (
                            <button
                                key={index}
                                onClick={() => goToSlide(index)}
                                className={`h-2 rounded-full transition-all duration-300 ${index === currentIndex
                                    ? "w-8 bg-[#00BDD5] shadow-[0_0_10px_#00BDD5]"
                                    : "w-2 bg-gray-600 hover:bg-gray-400"
                                    }`}
                                aria-label={`Go to slide ${index + 1}`}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

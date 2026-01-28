import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'link';
    size?: 'sm' | 'md' | 'lg' | 'icon';
    isLoading?: boolean;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant = 'primary', size = 'md', isLoading, leftIcon, rightIcon, children, disabled, ...props }, ref) => {

        const baseStyles = "inline-flex items-center justify-center font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none active:scale-95 uppercase tracking-wide";

        // Infoblox Style: Rounded Full (Pill)
        const roundedStyles = "rounded-full";

        const variants = {
            primary: "bg-[#00BDD5] text-[#040E15] hover:bg-[#00D4ED] shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/40 border border-transparent",
            secondary: "bg-[#040E15] text-white hover:bg-[#0B1E2B] shadow-lg hover:shadow-xl border border-transparent",
            outline: "border-2 border-[#00BDD5] text-[#00BDD5] bg-transparent hover:bg-[#00BDD5] hover:text-[#040E15]",
            ghost: "hover:bg-gray-100 text-gray-700 hover:text-gray-900 normal-case tracking-normal",
            destructive: "bg-red-600 text-white hover:bg-red-700 shadow-md hover:shadow-lg border border-transparent",
            link: "text-[#00BDD5] underline-offset-4 hover:underline shadow-none p-0 h-auto font-normal normal-case tracking-normal",
        };

        const sizes = {
            sm: "h-8 px-4 text-xs",
            md: "h-10 px-6 text-sm", // Standard pill size
            lg: "h-12 px-8 text-base",
            icon: "h-10 w-10",
        };

        return (
            <button
                ref={ref}
                disabled={disabled || isLoading}
                className={cn(
                    baseStyles,
                    roundedStyles,
                    variants[variant],
                    sizes[size],
                    className
                )}
                {...props}
            >
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {!isLoading && leftIcon && <span className="mr-2">{leftIcon}</span>}
                {children}
                {!isLoading && rightIcon && <span className="ml-2">{rightIcon}</span>}
            </button>
        );
    }
);

Button.displayName = "Button";

export { Button };

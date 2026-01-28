import type { Config } from "tailwindcss";

const config: Config = {
    content: [
        "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                background: "var(--background)",
                foreground: "var(--foreground)",
                infoblox: {
                    green: "var(--infoblox-green)",
                    cyan: "var(--infoblox-cyan)",
                    purple: "var(--infoblox-purple)",
                    black: "var(--infoblox-black)",
                    teal: "var(--infoblox-cyan)", // Mapping teal to cyan for consistency
                },
                surface: {
                    DEFAULT: "var(--surface)",
                    header: "var(--surface-header)",
                }
            },
            fontFamily: {
                sans: ["var(--font-inter)", "Arial", "sans-serif"],
            },
        },
    },
    plugins: [],
    darkMode: 'class',
};
export default config;

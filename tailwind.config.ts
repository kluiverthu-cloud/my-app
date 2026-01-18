import type { Config } from "tailwindcss";

const config: Config = {
    content: [
        "./pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./components/**/*.{js,ts,jsx,tsx,mdx}",
        "./app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                background: "#0F172A", // Deep Slate Blue/Black
                surface: "#1E293B",    // Lighter Slate for cards
                "surface-highlight": "#334155", // Hover state
                foreground: "#F8FAFC", // Almost White
                muted: "#94A3B8",      // Muted text

                // Neon/Opaque Accent Palette
                brand: {
                    primary: "#6366f1",   // Indigo 500
                    secondary: "#8b5cf6", // Violet 500
                    accent: "#06b6d4",    // Cyan 500
                    success: "#10b981",   // Emerald 500
                    warning: "#f59e0b",   // Amber 500
                    danger: "#ef4444",    // Red 500

                    // Specific Dashboard Colors from image (but opaque)
                    chart1: "#818CF8", // Soft Indigo
                    chart2: "#34D399", // Soft Emerald
                    chart3: "#FBBF24", // Soft Amber
                    chart4: "#F472B6", // Soft Pink
                }
            },
            borderRadius: {
                '4xl': '2.5rem',
            },
            animation: {
                'fade-in': 'fadeIn 0.5s ease-out',
                'slide-up': 'slideUp 0.5s ease-out',
                'pulse-slow': 'pulse 3s infinite',
                'float': 'float 3s ease-in-out infinite',
            },
            keyframes: {
                fadeIn: {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                },
                slideUp: {
                    '0%': { transform: 'translateY(20px)', opacity: '0' },
                    '100%': { transform: 'translateY(0)', opacity: '1' },
                },
                float: {
                    '0%, 100%': { transform: 'translateY(0)' },
                    '50%': { transform: 'translateY(-5px)' },
                }
            },
            boxShadow: {
                'glow': '0 0 20px -5px rgba(99, 102, 241, 0.4)',
                'glow-success': '0 0 20px -5px rgba(16, 185, 129, 0.4)',
            }
        },
    },
    plugins: [],
};
export default config;

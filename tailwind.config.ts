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
        dark: {
          900: "#0a0a0f",
          800: "#12121a",
          700: "#1a1a25",
        },
        glass: {
          light: "rgba(255, 255, 255, 0.08)",
          DEFAULT: "rgba(255, 255, 255, 0.05)",
          border: "rgba(255, 255, 255, 0.12)",
        },
        accent: {
          purple: "#A855F7",
          pink: "#EC4899",
          blue: "#3B82F6",
          green: "#22C55E",
          orange: "#F97316",
          red: "#EF4444",
          yellow: "#EAB308",
          cyan: "#06B6D4",
        },
      },
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          "PingFang SC",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
      },
      boxShadow: {
        glow: "0 0 40px rgba(168, 85, 247, 0.25)",
        "glow-sm": "0 0 20px rgba(168, 85, 247, 0.2)",
        "glow-blue": "0 0 40px rgba(59, 130, 246, 0.25)",
        "glow-green": "0 0 40px rgba(34, 197, 94, 0.25)",
        "glow-orange": "0 0 40px rgba(249, 115, 22, 0.25)",
        "glow-red": "0 0 40px rgba(239, 68, 68, 0.25)",
        "glow-pink": "0 0 40px rgba(236, 72, 153, 0.25)",
        "glow-yellow": "0 0 40px rgba(234, 179, 8, 0.25)",
        "glow-cyan": "0 0 40px rgba(6, 182, 212, 0.25)",
        // —— 限量系列 ——
        "glow-rose": "0 0 40px rgba(244, 114, 182, 0.32)",
        "glow-mint": "0 0 40px rgba(20, 184, 166, 0.3)",
        "glow-amber": "0 0 40px rgba(251, 191, 36, 0.3)",
        "glow-gold": "0 0 42px rgba(234, 179, 8, 0.35)",
        "glow-berry": "0 0 40px rgba(244, 63, 94, 0.3)",
      },
      borderRadius: {
        "3xl": "1.75rem",
        "4xl": "2.25rem",
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "bounce-subtle": "bounce 2s infinite",
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
      },
    },
  },
  plugins: [],
};

export default config;

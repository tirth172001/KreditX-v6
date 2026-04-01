/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        primary: {
          DEFAULT: "#00722f",
          dark: "#003323",
          light: "#16a34a",
          foreground: "#ffffff",
        },
        accent: { DEFAULT: "#D4A243", foreground: "#1C0A00" },
        // Stone palette as semantic tokens
        background: "#fafaf9",   // stone-50
        foreground: "#1c1917",   // stone-900
        muted: {
          DEFAULT: "#f5f5f4",    // stone-100
          foreground: "#78716c", // stone-500
        },
        border: "#e7e5e4",       // stone-200
        success: "#16A34A",
        error:   "#DC2626",
        warning: "#D97706",
        // Explicit stone shades for fine-grained control
        stone: {
          50:  "#fafaf9",
          100: "#f5f5f4",
          200: "#e7e5e4",
          300: "#d6d3d1",
          400: "#a8a29e",
          500: "#78716c",
          600: "#57534e",
          700: "#44403c",
          800: "#292524",
          900: "#1c1917",
        },
      },
      keyframes: {
        "draw-check": {
          "0%":   { strokeDashoffset: "100" },
          "100%": { strokeDashoffset: "0" },
        },
        "pulse-ring": {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(0,114,47,0.35)" },
          "50%":      { boxShadow: "0 0 0 14px rgba(0,114,47,0)" },
        },
        "fade-in-up": {
          "0%":   { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "spin-slow": {
          "0%":   { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
        shimmer: {
          "0%":   { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        "draw-check":  "draw-check 0.5s ease-out 0.2s forwards",
        "pulse-ring":  "pulse-ring 1.6s ease-in-out infinite",
        "fade-in-up":  "fade-in-up 350ms ease-out forwards",
        "spin-slow":   "spin-slow 1.8s linear infinite",
        shimmer:       "shimmer 1.4s infinite linear",
      },
    },
  },
  plugins: [],
};

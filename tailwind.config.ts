import type { Config } from "tailwindcss";

// Tokens do design system "Gifty" no Google Stitch.
export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: { sans: ["var(--font-inter)", "ui-sans-serif", "system-ui", "sans-serif"] },
      colors: {
        surface: { DEFAULT: "#f8f4ee", card: "#ffffff", high: "#f4f0ea" },
        ink: { DEFAULT: "#4a2c22", soft: "#7a665e" },
        primary: { DEFAULT: "#bf6244", container: "#ffede8", on: "#5c1902" },
        secondary: { DEFAULT: "#5f7b59", container: "#e0e9db", on: "#1d361a" },
        highlight: "#fffbea",
        outline: { DEFAULT: "#e6e2dc", strong: "#dbc1b9" },
        error: { DEFAULT: "#ba1a1a", container: "#ffdad6", on: "#410002" },
      },
      borderRadius: { sm: "8px", md: "12px", lg: "16px", xl: "20px", "2xl": "24px" },
      fontSize: {
        "headline-lg": ["24px", { lineHeight: "32px", letterSpacing: "-0.4px", fontWeight: "700" }],
        "headline-md": ["20px", { lineHeight: "28px", letterSpacing: "-0.3px", fontWeight: "700" }],
        "title-lg": ["17px", { lineHeight: "24px", letterSpacing: "-0.1px", fontWeight: "600" }],
        "title-md": ["15px", { lineHeight: "22px", fontWeight: "600" }],
        "body-md": ["15px", { lineHeight: "22px" }],
        "body-sm": ["13px", { lineHeight: "18px" }],
        "label-lg": ["15px", { lineHeight: "20px", fontWeight: "600" }],
        "label-md": ["13px", { lineHeight: "18px", letterSpacing: "0.1px", fontWeight: "600" }],
        "label-sm": ["12px", { lineHeight: "16px", letterSpacing: "0.2px", fontWeight: "600" }],
      },
      boxShadow: {
        card: "0 4px 16px -2px rgba(74,44,34,0.06)",
        button: "0 4px 14px -2px rgba(191,98,68,0.35)",
        soft: "0 4px 14px -2px rgba(74,44,34,0.08)",
        modal: "0 12px 32px -4px rgba(74,44,34,0.22)",
        nav: "0 12px 28px -8px rgba(74,44,34,0.5)",
        floating: "0 8px 20px -6px rgba(191,98,68,0.6)",
        group: "0 8px 24px -8px rgba(74,44,34,0.2)",
      },
    },
  },
  plugins: [],
} satisfies Config;

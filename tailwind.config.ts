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
        primary: {
          DEFAULT: "#0C3B2E",
          dark: "#0B2B26",
          deep: "#163832",
        },
        secondary: {
          DEFAULT: "#235347",
          mid: "#6d9773",
          light: "#8EB69B",
        },
        background: "#DAF1DE",
        accent: {
          DEFAULT: "#FFBA00",
          dark: "#B46617",
        },
        surface: "#FFFFFF",
        surface2: "#F2F7EF",
        text: {
          DEFAULT: "#163832",
          muted: "#235347",
          soft: "#6D9773",
        },
      },
      borderRadius: {
        xl: "1.5rem",
        "2xl": "2rem",
        "3xl": "2.5rem",
      },
      boxShadow: {
        soft: "0 24px 80px rgba(12, 59, 46, 0.08)",
        card: "0 18px 40px rgba(12, 59, 46, 0.12)",
        glow: "0 0 0 3px rgba(255, 186, 0, 0.14)",
      },
      fontFamily: {
        display: ["var(--font-playfair)", "Georgia", "serif"],
        sans: ["var(--font-inter)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;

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
        noir: {
          DEFAULT: "#0a0a0a",
          50: "#171717",
          100: "#1a1a1a",
          200: "#1f1f1f",
          300: "#262626",
          400: "#333333",
        },
        gold: {
          DEFAULT: "#d4af37",
          light: "#e5c76b",
          dark: "#b8960f",
        },
        silver: {
          DEFAULT: "#c0c0c0",
          light: "#d9d9d9",
          dark: "#999999",
        },
      },
      fontFamily: {
        mono: ["JetBrains Mono", "Fira Code", "monospace"],
        display: ["Oswald", "Impact", "sans-serif"],
      },
      aspectRatio: {
        "16/9": "16 / 9",
        "1.85/1": "1.85 / 1",
        "2.39/1": "2.39 / 1",
      },
      animation: {
        "fade-in": "fadeIn 0.3s ease-in-out",
        "slide-up": "slideUp 0.3s ease-out",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;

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
        studio: {
          50: "#faf9f7",
          100: "#f3f1ed",
          200: "#e6e2da",
          300: "#d4cec2",
          400: "#b5ada0",
          500: "#8f8678",
          600: "#6e6659",
          700: "#524c42",
          800: "#2e2b26",
          900: "#171614",
          950: "#0d0c0b",
        },
        terracotta: {
          500: "#c85a32",
          600: "#b04824",
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "sans-serif",
        ],
        mono: [
          "JetBrains Mono",
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Monaco",
          "Consolas",
          "monospace",
        ],
      },
    },
  },
  plugins: [],
};

export default config;

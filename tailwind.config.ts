import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          50: "#f7f8fa",
          100: "#eceff4",
          200: "#d8dee8",
          300: "#b9c3d2",
          400: "#8c99ad",
          500: "#5d6b82",
          600: "#3f4a5e",
          700: "#2a3344",
          800: "#1a2030",
          900: "#0e131e",
        },
        accent: {
          DEFAULT: "#2563eb",
          soft: "#dbeafe",
        },
        good: "#16a34a",
        warn: "#d97706",
        bad: "#dc2626",
      },
      fontFamily: {
        sans: ["ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "Roboto", "Helvetica Neue", "Arial", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Monaco", "Consolas", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;

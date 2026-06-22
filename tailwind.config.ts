import type { Config } from "tailwindcss";

// Design language from SPEC.md — editorial, warm, confident.
const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: "#F4EFE6", // warm background
        ink: "#1A1612", // deep brown-black text
        sienna: "#C8451B", // signal / alert accent
        moss: "#3D5A3D", // resolved / positive
        gold: "#A87C3D", // subtle accent
      },
      fontFamily: {
        // Wired to the next/font CSS variables defined in app/layout.tsx
        display: ["var(--font-display)", "serif"],
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;

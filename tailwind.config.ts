import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#eef3ee",
        "primary-container": "#9fb4a8",
        "primary-fixed": "#1b211e",
        secondary: "#8c9691",
        tertiary: "#8ef0b2",
        "tertiary-fixed": "#12231a",
        surface: "#080908",
        "surface-container": "#0d0f0e",
        "surface-container-low": "#111312",
        "surface-container-lowest": "#151817",
        "surface-container-high": "#1d211f",
        "surface-container-highest": "#272c29",
        "surface-dim": "#050605",
        "surface-variant": "#181b1a",
        "inverse-surface": "#eef3ee",
        "on-surface": "#f3f5f2",
        "on-surface-variant": "#a0aaa4",
        outline: "#515a55",
        "outline-variant": "#2a302d",
      },
      boxShadow: {
        "academic-card": "0 24px 60px rgba(0, 0, 0, 0.34), inset 0 1px 0 rgba(255, 255, 255, 0.035)",
        "academic-panel": "0 0 0 1px rgba(255, 255, 255, 0.055), 0 26px 70px rgba(0, 0, 0, 0.38)",
      },
    },
  },
  plugins: [],
};

export default config;

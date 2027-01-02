import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/app/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: "#1E2B23", soft: "#55635A" },
        leaf: { DEFAULT: "#1F5F3B", dark: "#164A2D", pale: "#E4EEDD" },
        lemon: { DEFAULT: "#FFD94A", pale: "#FFF3BF" },
        tomato: { DEFAULT: "#B3311F", pale: "#FBE9E5" },
        paper: "#F7F8F1",
        line: "#D5DCCB",
      },
      fontFamily: {
        sans: ["var(--font-nunito)", "system-ui", "sans-serif"],
        display: ["var(--font-caprasimo)", "Georgia", "serif"],
      },
    },
  },
  plugins: [],
};
export default config;

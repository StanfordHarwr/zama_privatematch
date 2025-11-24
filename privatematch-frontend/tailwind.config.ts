import type { Config } from "tailwindcss";

export default {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#0ea5e9",
        accent: "#06b6d4",
        support: "#14b8a6",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;



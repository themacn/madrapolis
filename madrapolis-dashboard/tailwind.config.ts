// tailwind.config.ts
import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        'dark-background': '#121212',
        'dark-surface': '#1E1E1E',
        'dark-primary': '#BB86FC',
        'dark-secondary': '#03DAC6',
        'dark-text-primary': '#FFFFFF',
        'dark-text-secondary': '#B0B0B0',
        'dark-accent': '#CF6679',
      },
      backgroundColor: {
        'dark': '#121212',
        'dark-elevated': '#1E1E1E',
      },
      textColor: {
        'dark-primary': '#FFFFFF',
        'dark-secondary': '#B0B0B0',
      },
      fontFamily: {
        'colonial': ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'dark-panel': '0 4px 6px rgba(0,0,0,0.2), 0 1px 3px rgba(0,0,0,0.12)',
      },
    },
  },
  plugins: [],
  // Force dark mode
  darkMode: 'class',
} satisfies Config;
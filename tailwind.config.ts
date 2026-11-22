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
        salon: {
          bg: '#FAF7F4',        // Warm linen / alabaster
          card: '#FFFFFF',      // Pure soft white
          subtle: '#F4EFEB',    // Gentle warm sand
          border: '#EAE4DC',    // Delicate warm border
          borderLight: '#F0EBE5',
          text: '#2D2826',      // Deep warm charcoal
          muted: '#7A716B',     // Warm stone muted
          clay: '#A26E5B',      // Warm terracotta / clay rose (salon signature)
          clayDark: '#8A5846',  // Hover state
          clayLight: '#F7EDE8', // Soft blush tint
          sage: '#5F7367',      // Soothing herbal/botanical green
          sageLight: '#EEF3F0',
          sand: '#D9CFC4',
        },
      },
      fontFamily: {
        serif: ['Georgia', 'Garamond', 'Palatino', 'serif'],
        sans: ['-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
export default config;

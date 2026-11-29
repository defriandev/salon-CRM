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
          bg: '#F6FCFC',        // Luminous soft ice / alabaster
          card: '#FFFFFF',      // Pure soft white
          subtle: '#EBF6F6',    // Light mint / ice tint
          border: '#DFECEE',    // Delicate cyan-tinted border
          borderLight: '#EDF5F6',
          text: '#16222F',      // Deep slate / dark navy charcoal
          muted: '#5F738A',     // Refined slate muted
          clay: '#00B5B8',      // Radiant Turquoise (reference image signature)
          clayDark: '#009699',  // Deep teal hover
          clayLight: '#E0F8F7', // Soft cyan glow
          sage: '#10B981',      // Fresh botanical emerald
          sageLight: '#ECFDF5',
          sand: '#D4E6E8',
          teal: '#00B5B8',
          tealDark: '#009699',
          tealLight: '#E0F8F7',
          lavender: '#F4EFFE',
          sky: '#EDF5FE',
          mint: '#20C997',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', '"Plus Jakarta Sans"', 'Inter', '-apple-system', 'sans-serif'],
        serif: ['var(--font-serif)', '"Playfair Display"', 'Georgia', 'serif'],
        script: ['var(--font-script)', 'Caveat', '"Playfair Display"', 'cursive'],
      },
      boxShadow: {
        'glow-teal': '0 4px 20px -2px rgba(0, 181, 184, 0.25)',
        'card-soft': '0 10px 30px -5px rgba(22, 34, 47, 0.05)',
      },
    },
  },
  plugins: [],
};
export default config;

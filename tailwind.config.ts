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
        'glow-teal-lg': '0 10px 30px -3px rgba(0, 181, 184, 0.38)',
        'card-soft': '0 10px 30px -5px rgba(22, 34, 47, 0.05)',
        'card-hover': '0 20px 40px -10px rgba(0, 181, 184, 0.16)',
      },
      keyframes: {
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px) translateX(0px)' },
          '50%': { transform: 'translateY(-14px) translateX(8px)' },
        },
        floatReverse: {
          '0%, 100%': { transform: 'translateY(0px) translateX(0px)' },
          '50%': { transform: 'translateY(12px) translateX(-10px)' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(22px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.92)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        shimmerSweep: {
          '0%': { transform: 'translateX(-120%) skewX(-15deg)' },
          '100%': { transform: 'translateX(220%) skewX(-15deg)' },
        },
      },
      animation: {
        'float-slow': 'floatSlow 7s ease-in-out infinite',
        'float-reverse': 'floatReverse 8s ease-in-out infinite',
        'fade-up': 'fadeUp 0.65s cubic-bezier(0.22, 1, 0.36, 1) both',
        'scale-in': 'scaleIn 0.4s cubic-bezier(0.22, 1, 0.36, 1) both',
        'shimmer-sweep': 'shimmerSweep 1.2s ease-in-out',
      },
    },
  },
  plugins: [],
};
export default config;

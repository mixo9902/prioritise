/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'figma-indigo': '#4F46E5',
        'figma-red': '#EF4444',
        'figma-yellow': '#FACC15',
        'figma-bg': '#F8FAFC',
      },
    },
  },
  plugins: [],
}
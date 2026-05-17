/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        ghana: {
          red: '#CF0A0A',
          gold: '#FCD116',
          green: '#006B3F',
        },
        urgency: {
          red: '#EF4444',
          amber: '#F59E0B',
          green: '#10B981',
        },
      },
    },
  },
  plugins: [],
};

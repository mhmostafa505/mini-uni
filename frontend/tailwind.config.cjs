/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#4f46e5', // Indigo 600
          hover: '#4338ca',   // Indigo 700
          light: '#e0e7ff',   // Indigo 100
        },
        secondary: {
          DEFAULT: '#64748b', // Slate 500
          light: '#f1f5f9',   // Slate 100
        },
        danger: '#ef4444',    // Red 500
        success: '#22c55e',   // Green 500
      }
    },
  },
  plugins: [],
};



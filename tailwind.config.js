/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#2563eb',
        success: '#10b981',
        warning: '#f59e0b',
        danger: '#ef4444',
      },
      spacing: {
        'touch': '44px',
        'button': '56px',
      },
      fontSize: {
        'display': '32px',
        'heading': '24px',
      }
    },
  },
  plugins: [],
}

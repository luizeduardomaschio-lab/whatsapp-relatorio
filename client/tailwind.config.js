/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        'wa': {
          dark: '#0B141A',
          card: '#111B21',
          'card-hover': '#16202A',
          green: '#25D366',
          'green-dark': '#1DA851',
          'green-light': '#53E08C',
          text: '#E9EDEF',
          'text-secondary': '#8696A0',
          'text-muted': '#5C6770',
          border: 'rgba(37, 211, 102, 0.15)',
          'border-strong': 'rgba(37, 211, 102, 0.35)',
          hover: 'rgba(37, 211, 102, 0.08)',
        }
      },
      fontFamily: {
        'heading': ['Segoe UI', 'sans-serif'],
        'body': ['Segoe UI', 'sans-serif'],
      },
      boxShadow: {
        'card': '0 4px 24px rgba(0, 0, 0, 0.35)',
        'card-hover': '0 8px 40px rgba(0, 0, 0, 0.45)',
        'green-glow': '0 0 20px rgba(37, 211, 102, 0.25)',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        }
      }
    },
  },
  plugins: [],
};

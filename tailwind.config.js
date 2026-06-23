/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Marca
        brand: {
          blue: '#3B82F6',
          green: '#10B981',
        },
        // Superfícies do tema dark
        dark: {
          bg: '#0D0D0D',
          bg2: '#111827',
          card: '#1E1E2E',
          border: '#2A2A3C',
        },
        // Superfícies do tema light
        light: {
          bg: '#F9FAFB',
          card: '#FFFFFF',
          border: '#E5E7EB',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Geist Sans', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        xl: '12px',
        '2xl': '16px',
      },
      boxShadow: {
        soft: '0 4px 20px rgba(0, 0, 0, 0.06)',
        card: '0 8px 30px rgba(0, 0, 0, 0.08)',
        glow: '0 0 0 1px rgba(59, 130, 246, 0.15), 0 8px 30px rgba(59, 130, 246, 0.08)',
      },
      backdropBlur: {
        glass: '12px',
      },
    },
  },
  plugins: [],
}

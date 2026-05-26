/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
      },
      colors: {
        // Indigo/violet brand palette
        brand: {
          50: '#F5F3FF',
          100: '#EDE9FE',
          200: '#DDD6FE',
          300: '#C4B5FD',
          400: '#A78BFA',
          500: '#8B5CF6',
          600: '#7C3AED',
          700: '#6D28D9',
          800: '#5B21B6',
          900: '#4C1D95',
        },
        sky: {
          50: '#EFF6FF',
          500: '#3B82F6',
          600: '#2563EB',
          700: '#1D4ED8',
        },
      },
      backgroundImage: {
        'brand-gradient':
          'linear-gradient(135deg, #6366F1 0%, #8B5CF6 50%, #A855F7 100%)',
        'soft-gradient':
          'radial-gradient(900px 500px at 100% -10%, rgba(139,92,246,0.18), transparent 60%), radial-gradient(700px 400px at -10% 30%, rgba(99,102,241,0.16), transparent 55%), linear-gradient(180deg, #FAFBFF 0%, #F4F5FF 100%)',
        'mesh':
          'radial-gradient(at 20% 10%, rgba(99,102,241,0.18), transparent 50%), radial-gradient(at 80% 0%, rgba(168,85,247,0.18), transparent 50%), radial-gradient(at 80% 100%, rgba(59,130,246,0.14), transparent 55%)',
      },
      boxShadow: {
        soft: '0 4px 20px -2px rgba(99, 102, 241, 0.10), 0 2px 6px -2px rgba(15, 23, 42, 0.04)',
        card: '0 8px 32px -8px rgba(99, 102, 241, 0.16), 0 2px 4px -2px rgba(15, 23, 42, 0.06)',
        glow: '0 12px 40px -8px rgba(139, 92, 246, 0.45)',
      },
      borderRadius: { '2xl': '1rem', '3xl': '1.5rem' },
      keyframes: {
        'fade-up': {
          '0%': { opacity: 0, transform: 'translateY(10px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        'pulse-soft': {
          '0%,100%': { opacity: 0.65 },
          '50%': { opacity: 1 },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.45s ease-out both',
        'pulse-soft': 'pulse-soft 2.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

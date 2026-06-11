import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', '"SF Pro Display"', '"SF Pro Text"', 'system-ui', 'sans-serif'],
        mono: ['"SF Mono"', '"Fira Code"', 'monospace'],
      },
      colors: {
        brand: {
          50:  '#f0f4ff',
          100: '#e0eaff',
          200: '#c7d7fe',
          300: '#a5bcfd',
          400: '#8098fb',
          500: '#5b74f7',
          600: '#3d51ec',
          700: '#3240d1',
          800: '#2a36a8',
          900: '#283284',
        },
        surface: {
          light: '#ffffff',
          elevated: '#f5f5f7',
          grouped: '#f2f2f7',
          inset:   '#e5e5ea',
        },
        text: {
          primary:   '#1d1d1f',
          secondary: '#6e6e73',
          tertiary:  '#aeaeb2',
          invert:    '#ffffff',
        },
        separator: '#d2d2d7',
      },
      borderRadius: {
        apple:    '12px',
        'apple-lg': '18px',
        'apple-xl': '24px',
      },
      boxShadow: {
        apple:    '0 2px 20px 0 rgba(0,0,0,.08)',
        'apple-md': '0 4px 40px 0 rgba(0,0,0,.12)',
        'apple-lg': '0 8px 60px 0 rgba(0,0,0,.16)',
      },
      keyframes: {
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(12px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to:   { opacity: '1' },
        },
      },
      animation: {
        'fade-up': 'fade-up .35s cubic-bezier(.22,1,.36,1) both',
        'fade-in': 'fade-in .25s ease both',
      },
      transitionTimingFunction: {
        apple: 'cubic-bezier(.22,1,.36,1)',
      },
    },
  },
  plugins: [],
}

export default config

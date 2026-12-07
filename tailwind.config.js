/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)',
        surface1: 'var(--surface-1)',
        surface2: 'var(--surface-2)',
        line: 'var(--border-subtle)',
        accent: 'var(--accent)',
        'accent-2': 'var(--accent-2)',
        ink: 'var(--text-primary)',
        'ink-2': 'var(--text-secondary)',
        muted: 'var(--text-muted)',
      },
      fontFamily: {
        sans: ['Vazirmatn', 'Segoe UI', 'Tahoma', 'system-ui', 'sans-serif'],
      },
      maxWidth: {
        shell: '1200px',
      },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Space Grotesk', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        primary: '#0a0a0f',
        secondary: '#12121a',
        accent: '#00d4ff',
        accentGlow: '#00d4ff33',
        accentDim: '#00d4ff15',
        surface: '#16161f',
        surfaceHover: '#1e1e2a',
        border: '#2a2a3a',
        textMain: '#e2e8f0',
        textMuted: '#64748b',
        textDim: '#334155',
        success: '#10b981',
        warning: '#f59e0b',
      }
    }
  },
  plugins: [],
}

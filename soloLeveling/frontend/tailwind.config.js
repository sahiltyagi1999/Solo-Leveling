/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{jsx,js}'],
  theme: {
    extend: {
      colors: {
        solo: {
          dark:   '#0a0a0f',
          darker: '#060608',
          card:   '#12121a',
          border: '#1e1e2e',
          purple: '#7c3aed',
          blue:   '#3b82f6',
          gold:   '#f59e0b',
          green:  '#10b981',
          red:    '#ef4444',
        },
        // CSS-variable backed tokens — automatically flip with data-theme
        theme: {
          page:   'var(--bg-page)',
          card:   'var(--bg-card)',
          card2:  'var(--bg-card2)',
          inset:  'var(--bg-inset)',
          border: 'var(--border)',
        },
      },
      textColor: {
        'theme-base':  'var(--text-base)',
        'theme-muted': 'var(--text-muted)',
        'theme-dim':   'var(--text-dim)',
        'theme-faint': 'var(--text-faint)',
      },
      backgroundColor: {
        'theme-page':   'var(--bg-page)',
        'theme-card':   'var(--bg-card)',
        'theme-inset':  'var(--bg-inset)',
        'theme-border': 'var(--bg-border)',
      },
      borderColor: {
        'theme': 'var(--border)',
      },
      backgroundImage: {
        'gradient-solo': 'linear-gradient(135deg, #0a0a0f 0%, #12121a 50%, #0a0a0f 100%)',
      },
      animation: {
        'level-up':   'levelUp 0.6s ease-out',
        'xp-fill':    'xpFill 0.8s ease-in-out',
        'pulse-gold': 'pulseGold 2s infinite',
        'float':      'float 3s ease-in-out infinite',
        'particle':   'particle 1.5s ease-out forwards',
      },
      keyframes: {
        levelUp:    { '0%': { transform: 'scale(0.5)', opacity: 0 }, '60%': { transform: 'scale(1.2)' }, '100%': { transform: 'scale(1)', opacity: 1 } },
        xpFill:     { '0%': { width: '0%' }, '100%': { width: 'var(--xp-width)' } },
        pulseGold:  { '0%, 100%': { boxShadow: '0 0 5px #f59e0b' }, '50%': { boxShadow: '0 0 20px #f59e0b, 0 0 40px #f59e0b' } },
        float:      { '0%, 100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-8px)' } },
        particle:   { '0%': { transform: 'translate(0, 0) scale(1)', opacity: 1 }, '100%': { transform: 'translate(var(--tx), var(--ty)) scale(0)', opacity: 0 } },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

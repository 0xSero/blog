const defaultTheme = require('tailwindcss/defaultTheme')

// Colors are RGB triplets held in CSS variables (styles/tokens.css) so that the
// "ink" (dark) and "vellum" (light) themes share one set of utilities and the
// opacity modifiers keep working, for example `border-ink/10`.
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`

module.exports = {
  content: [
    './pages/**/*.js',
    './components/**/*.js',
    './layouts/**/*.js',
    './lib/**/*.js',
    './data/**/*.{js,mdx,md}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bg: token('bg'),
        raised: token('raised'),
        sunken: token('sunken'),
        ink: {
          DEFAULT: token('ink'),
          soft: token('ink-soft'),
          faint: token('ink-faint'),
        },
        accent: {
          DEFAULT: token('accent'),
          strong: token('accent-strong'),
        },
        positive: token('positive'),
        negative: token('negative'),
      },
      fontFamily: {
        serif: [
          '"Newsreader Variable"',
          '"Iowan Old Style"',
          'Georgia',
          ...defaultTheme.fontFamily.serif,
        ],
        sans: ['"Inter Variable"', ...defaultTheme.fontFamily.sans],
        // The article face: X's own font where a device has it, then Inter.
        article: [
          'XVF',
          'TwitterChirp',
          '"Inter Variable"',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'Helvetica',
          'Arial',
          'sans-serif',
        ],
        mono: ['"JetBrains Mono Variable"', ...defaultTheme.fontFamily.mono],
      },
      fontSize: {
        '2xs': ['0.6875rem', { lineHeight: '1rem' }],
      },
      letterSpacing: {
        label: '0.14em',
      },
      maxWidth: {
        page: '68rem',
        essay: '48rem',
        wide: '56rem',
      },
      spacing: {
        gutter: 'clamp(1.5rem, 5vw, 3.5rem)',
        section: 'clamp(6rem, 13vw, 11rem)',
        // Space between the header and the first thing on a page.
        top: 'clamp(4.5rem, 11vw, 9rem)',
      },
      borderRadius: {
        arch: '999px 999px 0 0',
      },
      transitionTimingFunction: {
        'out-soft': 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      keyframes: {
        rise: {
          from: { opacity: '0', transform: 'translateY(12px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        fade: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        marquee: {
          from: { transform: 'translateX(0)' },
          to: { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        rise: 'rise 0.7s cubic-bezier(0.22, 1, 0.36, 1) both',
        fade: 'fade 0.6s ease-out both',
        marquee: 'marquee 48s linear infinite',
      },
    },
  },
  plugins: [require('@tailwindcss/forms')({ strategy: 'class' })],
}

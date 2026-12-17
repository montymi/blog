import type { Config } from 'tailwindcss';
import defaultTheme from 'tailwindcss/defaultTheme';

/**
 * The montymi design system's tokens under the same semantic names
 * chef.montymi.com uses. Values live in src/styles/index.css (`:root`, light
 * Chalk and dark Board, as RGB so opacity modifiers like `bg-ink/10` work);
 * components use these names, never hex. Designkit supplies the editable font,
 * spacing, and corner variables across all routes; dots keep their circular shape.
 */
const token = (name: string) => `rgb(var(--c-${name}) / <alpha-value>)`;

const config: Config = {
  content: [
    './index.html',
    './src/**/*.{ts,tsx}',
    './node_modules/@montymi/designkit/src/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      spacing: {
        ...Object.fromEntries(
          Object.entries(defaultTheme.spacing).map(([key, value]) => [
            key,
            `calc(${value} * var(--spacing-scale, 1))`,
          ]),
        ),
        '1': 'var(--space-1, 4px)',
        '2': 'var(--space-2, 8px)',
        '3': 'var(--space-3, 12px)',
        '4': 'var(--space-4, 16px)',
        '6': 'var(--space-5, 24px)',
        '8': 'var(--space-6, 32px)',
        '12': 'var(--space-7, 48px)',
        '16': 'var(--space-8, 64px)',
        '24': 'var(--space-9, 96px)',
      },
      fontFamily: {
        sans: ['var(--font-body, "IBM Plex Sans", Arial, sans-serif)'],
        display: ['var(--font-display, Newsreader, Georgia, serif)'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', '"SF Mono"', 'Menlo', 'monospace'],
      },
      colors: {
        surface: token('surface'),
        raised: token('raised'),
        inset: token('inset'),
        line: token('line'),
        'line-strong': token('line-strong'),
        grid: token('grid'),
        ink: token('ink'),
        muted: token('muted'),
        accent: token('accent'),
        'accent-soft': token('accent-soft'),
        'ink-soft': token('ink-soft'),
        good: token('good'),
        warn: token('warn'),
        time: token('time'),
        'on-accent': token('on-accent'),
        bad: token('bad'),
        'on-bad': token('on-bad'),
        highlight: token('highlight'),
        'on-highlight': token('on-highlight'),
        'face-top': token('face-top'),
        'face-left': token('face-left'),
        'face-right': token('face-right'),
        fall: token('fall'),
        cap: token('cap'),
        dawn: token('dawn'),
      },
      borderRadius: {
        sm: 'var(--radius-small, 2px)',
        DEFAULT: 'var(--radius-medium, 4px)',
        md: 'var(--radius-medium, 4px)',
        lg: 'var(--radius-large, 4px)',
        xl: 'var(--radius-large, 4px)',
      },
      maxWidth: { prose: '65ch' },
    },
  },
  plugins: [],
};

export default config;

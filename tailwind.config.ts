import type { Config } from "tailwindcss";

/*
 * HappyCSV "Ledger" design system.
 *
 * White paper, near-black ink, one vermilion accent. Components were written with
 * slate/emerald/teal utilities, so those scales are remapped here onto the new
 * neutrals instead of being rewritten class by class: `slate` is the warm-neutral
 * grey ramp and `emerald`/`teal` (the old brand) become the ink ramp, so primary
 * buttons render in solid ink and the old green success tints read as quiet greys.
 * The accent is used deliberately, through `accent`/`vermilion`, never by remap.
 * Every value is a CSS variable so the dark theme only redefines variables.
 */
const ramp = (name: string, steps: number[]) =>
  Object.fromEntries(steps.map((step) => [step, `rgb(var(--${name}-${step}) / <alpha-value>)`]));
const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/lib/registry.ts",
  ],
  theme: {
    extend: {
      colors: {
        slate: ramp('grey', STEPS),
        emerald: ramp('ink', STEPS),
        teal: ramp('ink', STEPS),
        vermilion: ramp('verm', STEPS),
        ink: 'rgb(var(--c-ink) / <alpha-value>)',
        muted: 'rgb(var(--c-muted) / <alpha-value>)',
        paper: 'rgb(var(--c-paper) / <alpha-value>)',
        sunk: 'rgb(var(--c-sunk) / <alpha-value>)',
        card: 'rgb(var(--c-card) / <alpha-value>)',
        line: 'rgb(var(--c-line) / <alpha-value>)',
        field: 'rgb(var(--c-field) / <alpha-value>)',
        rule: 'rgb(var(--c-rule) / <alpha-value>)',
        soft: 'rgb(var(--c-sunk) / <alpha-value>)',
        accent: 'rgb(var(--c-accent-text) / <alpha-value>)',
        signal: 'rgb(var(--c-accent) / <alpha-value>)',
        ok: 'rgb(var(--c-ok) / <alpha-value>)',
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'var(--font-sans)', 'ui-sans-serif', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      borderRadius: {
        DEFAULT: '4px',
        md: '5px',
        lg: '6px',
        xl: '8px',
        '2xl': '10px',
        '3xl': '12px',
      },
      boxShadow: {
        sm: '0 1px 0 rgb(var(--c-shadow) / 0.06)',
        DEFAULT: '0 1px 2px rgb(var(--c-shadow) / 0.08)',
        md: '0 2px 6px -2px rgb(var(--c-shadow) / 0.12)',
        lg: '0 8px 24px -12px rgb(var(--c-shadow) / 0.22)',
        xl: '0 16px 40px -20px rgb(var(--c-shadow) / 0.3)',
      },
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
};
export default config;

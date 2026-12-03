import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx,js,jsx}'],
  theme: {
    extend: {
      gridTemplateRows: {
        '24': 'repeat(24, minmax(0, 1fr))',
      },
      fontFamily: {
        display: ['Montserrat', 'sans-serif'],
        impact: ['Anton', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
        code: ['Fira Code', 'monospace'],
        pixel: ['Silkscreen', 'monospace'],
        ui: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // ─── Material Design 3 Color Tokens ───────────────────────────
        'primary': '#000000',
        'primary-container': '#131b2e',
        'on-primary': '#ffffff',
        'on-primary-container': '#7c839b',
        'primary-fixed': '#dae2fd',
        'primary-fixed-dim': '#bec6e0',
        'on-primary-fixed': '#131b2e',
        'on-primary-fixed-variant': '#3f465c',

        'secondary': '#0051d5',
        'secondary-container': '#316bf3',
        'on-secondary': '#ffffff',
        'on-secondary-container': '#fefcff',
        'secondary-fixed': '#dbe1ff',
        'secondary-fixed-dim': '#b4c5ff',
        'on-secondary-fixed': '#00174b',
        'on-secondary-fixed-variant': '#003ea8',

        'tertiary': '#000000',
        'tertiary-container': '#271901',
        'on-tertiary': '#ffffff',
        'on-tertiary-container': '#98805d',
        'tertiary-fixed': '#fcdeb5',
        'tertiary-fixed-dim': '#dec29a',
        'on-tertiary-fixed': '#271901',
        'on-tertiary-fixed-variant': '#574425',

        'error': '#ba1a1a',
        'error-container': '#ffdad6',
        'on-error': '#ffffff',
        'on-error-container': '#93000a',

        'surface': '#fcf8fa',
        'surface-dim': '#dcd9db',
        'surface-bright': '#fcf8fa',
        'surface-variant': '#e4e2e4',
        'surface-container': '#f0edef',
        'surface-container-low': '#f6f3f5',
        'surface-container-high': '#eae7e9',
        'surface-container-highest': '#e4e2e4',
        'surface-container-lowest': '#ffffff',
        'surface-tint': '#565e74',
        'on-surface': '#1b1b1d',
        'on-surface-variant': '#45464d',

        'outline': '#76777d',
        'outline-variant': '#c6c6cd',
        'inverse-surface': '#303032',
        'inverse-on-surface': '#f3f0f2',
        'inverse-primary': '#bec6e0',
        'background': '#fcf8fa',
        'on-background': '#1b1b1d',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        label: ['Public Sans', 'sans-serif'],
      },
      borderRadius: {
        'sm': '0.125rem',   // 2px — MD3 "nearly square"
        DEFAULT: '0.125rem',
        'lg': '0.25rem',
        'xl': '0.5rem',
        'full': '0.75rem',
      },
    },
  },
  plugins: [],
}

import type { Config } from "tailwindcss";

const token = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  darkMode: ["class"],
  content: ["./src/components/**/*.{ts,tsx}", "./src/app/**/*.{ts,tsx}"],
  theme: {
    screens: {
      xs: "420px",
      sm: "640px",
      md: "768px",
      lg: "1024px",
      xl: "1280px",
      "2xl": "1536px",
    },
    extend: {
      // Every colour is a token, so a palette or light/dark switch never needs a `dark:` class.
      colors: {
        page: token("page"),
        surface: token("surface"),
        muted: token("muted"),
        border: token("border"),
        ink: { DEFAULT: token("ink"), 2: token("ink-2"), 3: token("ink-3") },
        primary: { DEFAULT: token("primary"), fg: token("primary-fg") },
        accent: { DEFAULT: token("accent"), fg: token("accent-fg") },
        cloth: { DEFAULT: token("cloth"), fg: token("cloth-fg") },
        night: { DEFAULT: token("night"), fg: token("night-fg") },
        good: token("good"),
        warn: token("warn"),
        bad: token("bad"),
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Georgia", "serif"],
        mono: ["var(--f-mono)", "ui-monospace", "monospace"],
      },
      borderRadius: {
        ctl: "var(--r-ctl)",
        box: "var(--r-box)",
        sheet: "var(--r-sheet)",
      },
      boxShadow: {
        lift: "0 1px 2px rgb(var(--shadow) / 0.06), 0 12px 32px -12px rgb(var(--shadow) / 0.22)",
        float: "0 2px 6px rgb(var(--shadow) / 0.08), 0 40px 80px -32px rgb(var(--shadow) / 0.45)",
      },
      transitionTimingFunction: {
        out: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [],
};

export default config;

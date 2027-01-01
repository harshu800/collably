import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#FFF7F5",
          100: "#FBE7E4",
          500: "#D9777F",
          600: "#B95461",
          700: "#963D4B",
          leaf: "#7FB069",
          sprout: "#A7D28E",
          cream: "#F6F1E6",
          coral: "#F08E7A",
          ink: "#1F2A24",
          muted: "#6B7B72",
        },
        cream: {
          DEFAULT: "#FBF7F2",
          deep: "#F4ECE5",
          card: "#FFFFFF",
          tint: "#FFF8F5",
        },
        rose: {
          DEFAULT: "#E8A7A0",
          deep: "#B95461",
          wash: "#FFF0ED",
          pale: "#FBE7E4",
        },
        plum: {
          DEFAULT: "#2B1B22",
          soft: "#49383F",
        },
        espresso: {
          DEFAULT: "#2B1B22",
        },
        muted: "#766A6F",
        line: "#E9DFD9",
        sage: {
          DEFAULT: "#2F4A3A",
          wash: "#EAF0EA",
        },
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["Fraunces", "Iowan Old Style", "Palatino Linotype", "Georgia", "serif"],
      },
      borderRadius: {
        control: "var(--radius-control)",
        card: "20px",
        "2.5xl": "1.25rem",
      },
      spacing: {
        page: "var(--space-page)",
      },
      boxShadow: {
        soft: "var(--shadow-soft)",
        card: "var(--shadow-card)",
        lift: "var(--shadow-lift)",
      },
      transitionDuration: {
        180: "180ms",
      },
    },
  },
  plugins: [],
};

export default config;

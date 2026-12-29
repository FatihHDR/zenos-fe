/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        void: "#000000",
        shell: "#050505",
        panel: "#0a0a0a",
        panel2: "#111111",
        line: "#242424",
        lineSoft: "#181818",
        ink: "#ffffff",
        soft: "#d9d9d9",
        muted: "#686868",
        faint: "#4a4a4a",
        accent: "#ffffff",
        accentSoft: "#e8e8e8",
        success: "#ffffff",
        warn: "#bdbdbd",
        danger: "#ff5c5c",
      },
      fontFamily: {
        display: ['"Univers Ultra Cond"', '"Arial Narrow"', "system-ui", "sans-serif"],
        thinDisplay: ['"Univers Thin Cond"', '"Univers Ultra Cond"', '"Arial Narrow"', "sans-serif"],
        body: ['"Montserrat"', '"Segoe UI"', "system-ui", "sans-serif"],
        sans: ['"Montserrat"', '"Segoe UI"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "Consolas", "monospace"],
      },
      borderRadius: {
        none: "0px",
        sm: "0px",
        DEFAULT: "0px",
        md: "0px",
        lg: "0px",
        xl: "0px",
        "2xl": "0px",
        "3xl": "0px",
        xl2: "0px",
        full: "9999px",
      },
      boxShadow: {
        glow: "0 0 40px rgba(255, 255, 255, 0.08)",
        card: "none",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "pulse-ring": {
          "0%": { transform: "scale(0.8)", opacity: "0.75" },
          "80%,100%": { transform: "scale(2.8)", opacity: "0" },
        },
        blink: {
          "0%,100%": { opacity: "1" },
          "50%": { opacity: "0.18" },
        },
        "scan-x": {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(300%)" },
        },
        "slow-spin": {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.55s cubic-bezier(0.2,0.8,0.2,1) both",
        "fade-in": "fade-in 0.45s ease-out both",
        "pulse-ring": "pulse-ring 2.4s cubic-bezier(0.2,0.8,0.2,1) infinite",
        blink: "blink 1.2s steps(1,end) infinite",
        "scan-x": "scan-x 1.6s cubic-bezier(0.4,0,0.2,1) infinite",
        "slow-spin": "slow-spin 42s linear infinite",
      },
    },
  },
  plugins: [],
};

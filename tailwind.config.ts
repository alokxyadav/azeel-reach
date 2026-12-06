import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#171A18",
        brand: { DEFAULT: "#16A36A", dark: "#087A4B", light: "#EAF7F0" },
        line: "#E8ECE9",
        muted: "#777F79",
        night: "#111512",
      },
      keyframes: {
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-14px)" } },
        "fade-up": { from: { opacity: "0", transform: "translateY(14px)" }, to: { opacity: "1", transform: "none" } },
        "fade-in": { from: { opacity: "0" }, to: { opacity: "1" } },
        marquee: { from: { transform: "translateX(0)" }, to: { transform: "translateX(-50%)" } },
        gradient: { "0%": { backgroundPosition: "0% 50%" }, "100%": { backgroundPosition: "100% 50%" } },
        ring: { "0%": { transform: "scale(1)", opacity: "0.5" }, "100%": { transform: "scale(1.9)", opacity: "0" } },
        toast: { from: { opacity: "0", transform: "translateY(10px) scale(.96)" }, to: { opacity: "1", transform: "none" } },
        pop: { "0%": { transform: "scale(.6)" }, "60%": { transform: "scale(1.25)" }, "100%": { transform: "scale(1)" } },
        caret: { "0%,100%": { opacity: "1" }, "50%": { opacity: "0" } },
      },
      animation: {
        float: "float 7s ease-in-out infinite", "float-slow": "float 11s ease-in-out infinite",
        "fade-up": "fade-up .6s cubic-bezier(.2,.7,.2,1) both", "fade-in": "fade-in .5s ease both",
        marquee: "marquee 38s linear infinite", gradient: "gradient 6s ease-in-out infinite alternate",
        toast: "toast .35s cubic-bezier(.2,.7,.2,1) both", pop: "pop .35s ease both",
        ring: "ring 2.4s ease-out infinite", caret: "caret 1s step-end infinite",
      },
      fontFamily: { sans: ["var(--font-inter)", "ui-sans-serif", "system-ui", "sans-serif"] },
    },
  },
  plugins: [],
};
export default config;

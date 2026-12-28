import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "var(--primary)",
        "primary-dark": "var(--primary-dark)",
        surface: "var(--surface)",
        ink: "var(--text)",
        muted: "var(--muted)",
        line: "var(--border)",
        success: "var(--success)",
        warning: "var(--warning)",
        danger: "var(--danger)",
        info: "var(--info)",
      },
      boxShadow: {
        card: "0 1px 2px rgba(124,45,18,.05), 0 4px 14px rgba(124,45,18,.06)",
        pop: "0 16px 48px rgba(60,30,10,.22)",
      },
      borderRadius: {
        control: "8px",
        card: "12px",
      },
    },
  },
  plugins: [],
};
export default config;

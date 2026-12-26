import type { Config } from "tailwindcss";
const v = (n: string) => `var(--${n})`;
export default {
  content: ["./app/**/*.tsx"],
  theme: { extend: {
    colors: { bg: v("bg"), panel: v("panel"), ink: v("ink"), mute: v("mute"), line: v("line"), accent: v("accent") },
    fontFamily: { head: ['"Bricolage Grotesque"', "sans-serif"], body: ['"Source Sans 3"', "sans-serif"] },
    borderRadius: { sm: "0.375rem", md: "0.625rem", lg: "0.875rem" },
    boxShadow: {
      sm: "0 1px 3px rgba(23,33,58,0.08)",
      md: "0 12px 30px rgba(23,33,58,0.12)",
    },
  } },
} satisfies Config;

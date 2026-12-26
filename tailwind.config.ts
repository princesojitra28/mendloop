import type { Config } from "tailwindcss";
const v = (n: string) => `var(--${n})`;
export default {
  content: ["./app/**/*.tsx"],
  theme: { extend: {
    colors: { bg: v("bg"), panel: v("panel"), ink: v("ink"), mute: v("mute"), line: v("line"), accent: v("accent") },
    fontFamily: { head: ['"Bricolage Grotesque"', "sans-serif"], body: ['"Source Sans 3"', "sans-serif"] },
  } },
} satisfies Config;

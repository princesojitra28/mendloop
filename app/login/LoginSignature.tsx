"use client";

import { motion, useReducedMotion } from "motion/react";
import { motionTiming } from "@/lib/motion";

export default function LoginSignature() {
  const reducedMotion = useReducedMotion();
  return (
    <motion.div aria-hidden="true"
      initial={reducedMotion ? false : { opacity: 0 }}
      animate={{ opacity: 0.16 }}
      transition={{ duration: reducedMotion ? 0 : motionTiming.card.duration }}
      className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
      <pre className="w-[min(44rem,92vw)] rotate-[-2deg] font-mono text-[clamp(0.75rem,1.8vw,1.05rem)] leading-7 text-ink">
        <span>{"const fix = (code) => {\n"}</span>
        <span>{"  return code\n"}</span>
        <motion.span
          animate={reducedMotion ? { backgroundColor: "rgba(220,38,38,0.12)", color: "#dc2626" } : {
            backgroundColor: ["rgba(220,38,38,0.12)", "rgba(22,163,74,0.12)", "rgba(220,38,38,0.12)"],
            color: ["#dc2626", "#16a34a", "#dc2626"],
          }}
          transition={reducedMotion ? { duration: 0 } : {
            duration: motionTiming.signature.duration,
            ease: motionTiming.signature.ease,
            repeat: Infinity,
          }}
          className="inline-block rounded px-1">
          {"    .map(line => line)\n"}
        </motion.span>
        <span>{"    .filter(Boolean);\n"}</span>
        <span>{"};"}</span>
      </pre>
    </motion.div>
  );
}

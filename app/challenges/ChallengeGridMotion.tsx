"use client";

import { motion, useAnimationControls, useReducedMotion } from "motion/react";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { hasEnteredChallengePage, markChallengePageEntered, motionTiming } from "@/lib/motion";

export default function ChallengeGridMotion({ children }: { children: React.ReactNode }) {
  const reducedMotion = useReducedMotion();
  const params = useSearchParams().toString();
  const previousParams = useRef(params);
  const isFirstMount = !hasEnteredChallengePage();
  const controls = useAnimationControls();

  useEffect(() => {
    if (isFirstMount) {
      markChallengePageEntered();
      controls.set({ opacity: 1 });
    } else {
      controls.start({
        opacity: 1,
        transition: { duration: reducedMotion ? 0 : motionTiming.challengeFilter.duration, ease: motionTiming.challengeFilter.ease },
      });
    }
  }, [controls, isFirstMount, reducedMotion]);

  useEffect(() => {
    if (previousParams.current === params) return;
    previousParams.current = params;
    controls.start({
      opacity: [0.72, 1],
      transition: { duration: reducedMotion ? 0 : motionTiming.challengeFilter.duration, ease: motionTiming.challengeFilter.ease },
    });
  }, [params, controls, reducedMotion]);

  return (
    <motion.div
      initial={reducedMotion || isFirstMount ? false : { opacity: 0.72 }}
      animate={controls}>
      {children}
    </motion.div>
  );
}

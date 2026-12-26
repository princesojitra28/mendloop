"use client";

import { motion, useReducedMotion } from "motion/react";
import { hasEnteredChallengePage, motionTiming } from "@/lib/motion";

export default function ChallengeCardMotion({
  index,
  children,
}: {
  index: number;
  children: React.ReactNode;
}) {
  const reducedMotion = useReducedMotion();
  const shouldEnter = !hasEnteredChallengePage();
  const delay = Math.min(index * motionTiming.challengeCard.stagger, motionTiming.challengeCard.maxDelay);

  return (
    <motion.div
      initial={reducedMotion || !shouldEnter ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={reducedMotion ? undefined : { y: motionTiming.challengeCard.hoverLift }}
      transition={{
        duration: reducedMotion ? 0 : motionTiming.challengeCard.duration,
        delay: reducedMotion || !shouldEnter ? 0 : delay,
        ease: motionTiming.challengeCard.ease,
      }}
      className="h-full">
      {children}
    </motion.div>
  );
}

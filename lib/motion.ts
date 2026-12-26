export const motionTiming = {
  card: { duration: 0.4, ease: [0.16, 1, 0.3, 1] },
  tagline: { duration: 0.35, stagger: 0.12, ease: [0.16, 1, 0.3, 1] },
  signature: { duration: 4.8, ease: "easeInOut" },
  focus: { duration: 0.15 },
  button: { duration: 0.15, ease: [0.16, 1, 0.3, 1] },
  shake: { duration: 0.45 },
  spinner: { duration: 0.8 },
  success: { duration: 0.22 },
  challengeCard: { duration: 0.32, stagger: 0.06, maxDelay: 0.4, hoverLift: -2, ease: [0.16, 1, 0.3, 1] },
  challengeFilter: { duration: 0.18, ease: [0.16, 1, 0.3, 1] },
} as const;

let challengePageEntered = false;

export function hasEnteredChallengePage() {
  return challengePageEntered;
}

export function markChallengePageEntered() {
  challengePageEntered = true;
}

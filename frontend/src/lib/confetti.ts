import confetti from 'canvas-confetti';

/** Honor the user's "reduce motion" preference — canvas-confetti doesn't on its own. */
function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined'
    && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
}

export function fireTopicComplete() {
  if (prefersReducedMotion()) return;
  confetti({
    particleCount: 120,
    spread: 80,
    origin: { y: 0.65 },
    colors: ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'],
    startVelocity: 35,
    gravity: 0.8,
    scalar: 0.9,
  });
}

export function fireMiniCelebration() {
  if (prefersReducedMotion()) return;
  confetti({
    particleCount: 40,
    spread: 60,
    origin: { y: 0.7 },
    colors: ['#6366f1', '#10b981', '#f59e0b'],
    startVelocity: 25,
    gravity: 1,
    scalar: 0.7,
  });
}

export function fireStreakCelebration() {
  if (prefersReducedMotion()) return;
  const duration = 1500;
  const end = Date.now() + duration;

  const frame = () => {
    confetti({
      particleCount: 3,
      angle: 60,
      spread: 55,
      origin: { x: 0 },
      colors: ['#f59e0b', '#fbbf24', '#fcd34d'],
    });
    confetti({
      particleCount: 3,
      angle: 120,
      spread: 55,
      origin: { x: 1 },
      colors: ['#f59e0b', '#fbbf24', '#fcd34d'],
    });

    if (Date.now() < end) requestAnimationFrame(frame);
  };

  frame();
}

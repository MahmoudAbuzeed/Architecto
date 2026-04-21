/**
 * Tiny inline confetti burst — ~50 LOC, no dependency. Spawns colored particles
 * at the given client (x, y) and cleans them up after the animation.
 */
export function burstConfetti(x: number, y: number, count = 26) {
  if (typeof window === 'undefined') return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

  const colors = ['#f97316', '#ef4444', '#ec4899', '#6366f1', '#10b981', '#fbbf24'];
  const root = document.createElement('div');
  root.style.cssText = `position:fixed;left:${x}px;top:${y}px;pointer-events:none;z-index:9999`;
  document.body.appendChild(root);

  for (let i = 0; i < count; i++) {
    const p = document.createElement('span');
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
    const dist = 60 + Math.random() * 80;
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist - 40;
    const size = 6 + Math.random() * 6;
    const color = colors[i % colors.length];
    const rot = (Math.random() - 0.5) * 540;
    p.style.cssText = `position:absolute;width:${size}px;height:${size}px;background:${color};border-radius:2px;left:-${size / 2}px;top:-${size / 2}px;transition:transform .9s cubic-bezier(.2,.7,.3,1), opacity .9s;will-change:transform,opacity`;
    root.appendChild(p);
    requestAnimationFrame(() => {
      p.style.transform = `translate(${dx}px, ${dy + 120}px) rotate(${rot}deg)`;
      p.style.opacity = '0';
    });
  }

  setTimeout(() => root.remove(), 1100);
}

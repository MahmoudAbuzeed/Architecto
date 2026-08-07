/**
 * "Draw-on" animation for a freshly rendered SVG diagram: strokes sketch
 * themselves in stroke-by-stroke (stroke-dashoffset via WAAPI), then labels
 * fade in. Pairs with the hand-drawn Mermaid look so a Learn diagram feels
 * like the tutor drawing live on a whiteboard.
 *
 * WAAPI (el.animate) is used instead of CSS classes because the SVG is
 * injected DOM (not React-managed) and the design system forbids new CSS files.
 * Callers are responsible for reduced-motion gating (useJuice().reduced).
 */

/** Skip the animation entirely on huge diagrams — rough.js multiplies path counts. */
const MAX_ANIMATED_SHAPES = 150;

export function isRoughlyInViewport(el: Element): boolean {
  const r = el.getBoundingClientRect();
  return r.bottom > 0 && r.top < window.innerHeight;
}

export function animateDrawOn(svg: SVGSVGElement): void {
  if (typeof svg.animate !== 'function') return;

  const shapes = Array.from(
    svg.querySelectorAll<SVGGeometryElement>(
      'path, line, polyline, polygon, rect, circle, ellipse',
    ),
  ).filter((el) => {
    const stroke = el.getAttribute('stroke') ?? getComputedStyle(el).stroke;
    return !!stroke && stroke !== 'none' && typeof el.getTotalLength === 'function';
  });
  if (shapes.length === 0 || shapes.length > MAX_ANIMATED_SHAPES) return;

  // Whole sketch completes in ≤ ~1.4s regardless of complexity.
  const total = Math.min(1400, 400 + shapes.length * 35);

  shapes.forEach((el, i) => {
    let len = 0;
    try {
      len = el.getTotalLength();
    } catch {
      return;
    }
    if (!len || !isFinite(len)) return;

    // Rough dashed edges carry their own dasharray — restore it after.
    const prevDasharray = el.style.strokeDasharray;
    el.style.strokeDasharray = `${len}`;
    el.style.strokeDashoffset = `${len}`;
    const anim = el.animate(
      [{ strokeDashoffset: len }, { strokeDashoffset: 0 }],
      {
        duration: total * 0.45,
        delay: (i / shapes.length) * total * 0.6,
        easing: 'ease-out',
        fill: 'forwards',
      },
    );
    anim.onfinish = () => {
      el.style.strokeDasharray = prevDasharray;
      el.style.strokeDashoffset = '';
    };
  });

  // Labels (SVG text + htmlLabels foreignObject) fade in as strokes complete.
  svg.querySelectorAll<SVGElement>('text, foreignObject').forEach((el, i) => {
    if (typeof el.animate !== 'function') return;
    el.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 250,
      delay: total * 0.45 + i * 15,
      easing: 'ease-out',
      fill: 'backwards',
    });
  });
}

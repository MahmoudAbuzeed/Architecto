import { useContext, useEffect, useRef } from 'react';
import { annotate } from 'rough-notation';
import type { RoughAnnotation } from 'rough-notation/lib/model';
import { useJuice } from '@/hooks/useJuice';
import { AnnotationBudgetContext } from '@/lib/annotation-budget';

/**
 * Learn-mode <strong> renderer: hand-sketched underline (rough-notation) drawn
 * when the term scrolls into view — the whiteboard-marker counterpart to the
 * hand-drawn diagrams. Registered only for settled (non-streaming) messages;
 * everywhere else bold degrades to plain bold.
 */
export function KeyTermHighlight({ children }: { children?: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const budget = useContext(AnnotationBudgetContext);
  const { reduced } = useJuice();
  const reducedRef = useRef(reduced);

  useEffect(() => {
    reducedRef.current = reduced;
  }, [reduced]);

  useEffect(() => {
    const el = ref.current;
    if (!el || !budget) return;
    // Headings/links/code/tables/callouts style themselves — never scribble there.
    if (el.closest('h1,h2,h3,h4,h5,h6,a,code,pre,th,[role="note"]')) return;
    if ((el.textContent ?? '').trim().length < 3) return;
    if (typeof IntersectionObserver === 'undefined') return;
    if (!budget.claim()) return;

    let annotation: RoughAnnotation | null = null;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        // var() doesn't resolve inside SVG presentation attributes — resolve the
        // token at draw time (annotations drawn before a theme flip keep the old
        // color; they're ephemeral decorations, acceptable).
        const color =
          getComputedStyle(document.documentElement)
            .getPropertyValue('--primary')
            .trim() || 'currentColor';
        annotation = annotate(el, {
          type: 'underline',
          color,
          strokeWidth: 2,
          padding: 2,
          multiline: true,
          iterations: 1,
          animate: !reducedRef.current,
          animationDuration: 500,
        });
        annotation.show();
      },
      { threshold: 0.75 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      annotation?.remove();
      budget.release();
    };
    // Mount-once by design: element identity is stable for the message's lifetime.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <strong ref={ref}>{children}</strong>;
}

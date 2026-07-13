import { useEffect, useRef } from 'react';
import { useJuice } from './useJuice';

/**
 * Pointer drag-to-scroll (grab + inertia) for a native `overflow-x-auto`
 * container. Mouse/pen only — touch keeps the browser's native momentum scroll.
 *
 * Suppresses the click that would otherwise fire on a child after a drag, so
 * dragging a rail of buttons/cards never triggers an accidental navigation.
 * Under reduced motion the drag still works but the release inertia is skipped.
 */
export function useDragScroll<T extends HTMLElement = HTMLDivElement>(
  ref: React.RefObject<T | null>,
) {
  const { reduced } = useJuice();
  const drag = useRef({
    down: false,
    moved: false,
    startX: 0,
    startScroll: 0,
    lastX: 0,
    lastT: 0,
    v: 0,
    raf: 0,
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const s = drag.current;

    const cancelMomentum = () => {
      if (s.raf) cancelAnimationFrame(s.raf);
      s.raf = 0;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || e.button !== 0) return; // native touch scroll
      cancelMomentum();
      s.down = true;
      s.moved = false;
      s.startX = e.clientX;
      s.startScroll = el.scrollLeft;
      s.lastX = e.clientX;
      s.lastT = performance.now();
      s.v = 0;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!s.down) return;
      const dx = e.clientX - s.startX;
      if (Math.abs(dx) > 4) {
        s.moved = true;
        el.style.cursor = 'grabbing';
        el.style.userSelect = 'none';
      }
      el.scrollLeft = s.startScroll - dx;
      const now = performance.now();
      const dt = now - s.lastT;
      if (dt > 0) s.v = (e.clientX - s.lastX) / dt; // px per ms
      s.lastX = e.clientX;
      s.lastT = now;
    };

    const endDrag = () => {
      if (!s.down) return;
      s.down = false;
      el.style.cursor = 'grab';
      el.style.userSelect = '';
      let v = s.v * 16; // ~px per frame
      const step = () => {
        v *= 0.92;
        if (Math.abs(v) < 0.4) {
          s.raf = 0;
          return;
        }
        el.scrollLeft -= v;
        s.raf = requestAnimationFrame(step);
      };
      if (!reduced && Math.abs(v) > 0.6) s.raf = requestAnimationFrame(step);
    };

    // Swallow the click that bubbles up right after a drag gesture.
    const onClickCapture = (e: MouseEvent) => {
      if (s.moved) {
        e.stopPropagation();
        e.preventDefault();
        s.moved = false;
      }
    };

    el.style.cursor = 'grab';
    el.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', endDrag);
    el.addEventListener('click', onClickCapture, true);

    return () => {
      cancelMomentum();
      el.style.cursor = '';
      el.style.userSelect = '';
      el.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', endDrag);
      el.removeEventListener('click', onClickCapture, true);
    };
  }, [ref, reduced]);
}

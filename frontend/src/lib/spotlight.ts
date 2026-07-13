/** Write the pointer's element-local coords to `--mx`/`--my` (no React re-render). */
export function writeSpotlightVars(el: HTMLElement, clientX: number, clientY: number) {
  const r = el.getBoundingClientRect();
  el.style.setProperty('--mx', `${clientX - r.left}px`);
  el.style.setProperty('--my', `${clientY - r.top}px`);
}

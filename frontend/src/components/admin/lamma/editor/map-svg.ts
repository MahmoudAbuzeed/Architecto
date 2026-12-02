/**
 * Makes a fetched map SVG safe to place inline: no scripts, no embedded HTML,
 * no event handlers or javascript: links. Returns null when it is not an SVG.
 */
export function sanitizeSvg(markup: string): string | null {
  const parsed = new DOMParser().parseFromString(markup, 'image/svg+xml');
  const root = parsed.documentElement ?? parsed.firstElementChild;
  if (!root || root.nodeName.toLowerCase() !== 'svg' || parsed.getElementsByTagName('parsererror').length) {
    return null;
  }
  for (const tag of ['script', 'foreignObject', 'iframe', 'object', 'embed']) {
    for (const el of Array.from(root.getElementsByTagName(tag))) el.remove();
  }
  const walk = (el: Element) => {
    for (const attr of Array.from(el.attributes)) {
      const name = attr.name.toLowerCase();
      const value = attr.value.trim().toLowerCase();
      if (name.startsWith('on')) el.removeAttribute(attr.name);
      else if ((name === 'href' || name === 'xlink:href') && value.startsWith('javascript:')) {
        el.removeAttribute(attr.name);
      }
    }
    for (const child of Array.from(el.children)) walk(child);
  };
  walk(root);
  root.setAttribute('width', '100%');
  root.removeAttribute('height');
  return new XMLSerializer().serializeToString(root);
}

/** The id of the nearest region element at or above `target`, inside `root`. */
export function regionAt(target: Element | null, root: Element, known: ReadonlySet<string>): string | null {
  for (let el: Element | null = target; el && el !== root; el = el.parentElement) {
    if (el.id && known.has(el.id)) return el.id;
  }
  return null;
}

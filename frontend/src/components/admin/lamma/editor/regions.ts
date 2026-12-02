import type { RegionShape } from '@/types/lamma';

export interface Point {
  x: number;
  y: number;
}

/** Smaller than this (image pixels) is a slip of the mouse, not a region. */
export const MIN_REGION_SIDE = 8;

export const clampPoint = (p: Point, width: number, height: number): Point => ({
  x: Math.min(width, Math.max(0, p.x)),
  y: Math.min(height, Math.max(0, p.y)),
});

/** A rectangle from two drag corners, in whole image pixels. */
export function rectFrom(a: Point, b: Point): RegionShape {
  const x = Math.round(Math.min(a.x, b.x));
  const y = Math.round(Math.min(a.y, b.y));
  return {
    type: 'rect',
    x,
    y,
    w: Math.round(Math.max(a.x, b.x)) - x,
    h: Math.round(Math.max(a.y, b.y)) - y,
  };
}

/** A circle centred on the drag start (the app reads x, y as the centre). */
export function circleFrom(center: Point, edge: Point): RegionShape {
  return {
    type: 'circle',
    x: Math.round(center.x),
    y: Math.round(center.y),
    r: Math.round(Math.hypot(edge.x - center.x, edge.y - center.y)),
  };
}

export function polygonFrom(points: Point[]): RegionShape {
  return { type: 'polygon', points: points.map((p) => [Math.round(p.x), Math.round(p.y)]) };
}

export function isUsable(shape: RegionShape): boolean {
  switch (shape.type) {
    case 'rect':
      return Math.min(shape.w ?? 0, shape.h ?? 0) >= MIN_REGION_SIDE;
    case 'circle':
      return (shape.r ?? 0) * 2 >= MIN_REGION_SIDE;
    case 'polygon':
      return (shape.points?.length ?? 0) >= 3 && polygonArea(shape.points ?? []) >= MIN_REGION_SIDE ** 2;
    default:
      return false;
  }
}

function polygonArea(points: Array<[number, number]>): number {
  let sum = 0;
  for (let i = 0; i < points.length; i++) {
    const [x1, y1] = points[i];
    const [x2, y2] = points[(i + 1) % points.length];
    sum += x1 * y2 - x2 * y1;
  }
  return Math.abs(sum) / 2;
}

/** Whether a point (image pixels) falls inside the shape. */
export function contains(shape: RegionShape, p: Point): boolean {
  switch (shape.type) {
    case 'rect': {
      const x = shape.x ?? 0;
      const y = shape.y ?? 0;
      return p.x >= x && p.y >= y && p.x <= x + (shape.w ?? 0) && p.y <= y + (shape.h ?? 0);
    }
    case 'circle':
      return Math.hypot(p.x - (shape.x ?? 0), p.y - (shape.y ?? 0)) <= (shape.r ?? 0);
    case 'polygon': {
      const pts = shape.points ?? [];
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i];
        const [xj, yj] = pts[j];
        const crosses = yi > p.y !== yj > p.y && p.x < ((xj - xi) * (p.y - yi)) / (yj - yi) + xi;
        if (crosses) inside = !inside;
      }
      return inside;
    }
    default:
      return false;
  }
}

/** Where to put a region's label: the middle of its bounding box. */
export function labelPoint(shape: RegionShape): Point {
  switch (shape.type) {
    case 'rect':
      return { x: (shape.x ?? 0) + (shape.w ?? 0) / 2, y: (shape.y ?? 0) + (shape.h ?? 0) / 2 };
    case 'circle':
      return { x: shape.x ?? 0, y: shape.y ?? 0 };
    case 'polygon': {
      const pts = shape.points ?? [];
      if (!pts.length) return { x: 0, y: 0 };
      const xs = pts.map((p) => p[0]);
      const ys = pts.map((p) => p[1]);
      return {
        x: (Math.min(...xs) + Math.max(...xs)) / 2,
        y: (Math.min(...ys) + Math.max(...ys)) / 2,
      };
    }
    default:
      return { x: 0, y: 0 };
  }
}

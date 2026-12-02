import { describe, expect, it } from 'vitest';
import { circleFrom, clampPoint, contains, isUsable, labelPoint, polygonFrom, rectFrom } from './regions';

describe('region shapes', () => {
  it('makes a rectangle from corners dragged in any direction', () => {
    expect(rectFrom({ x: 120.4, y: 80.6 }, { x: 20.2, y: 10.1 })).toEqual({ type: 'rect', x: 20, y: 10, w: 100, h: 71 });
  });

  it('makes a circle centred on the drag start', () => {
    expect(circleFrom({ x: 50, y: 50 }, { x: 80, y: 90 })).toEqual({ type: 'circle', x: 50, y: 50, r: 50 });
  });

  it('rounds polygon corners to whole pixels', () => {
    expect(polygonFrom([{ x: 0.4, y: 0.6 }, { x: 10, y: 0 }, { x: 10, y: 10 }])).toEqual({
      type: 'polygon',
      points: [[0, 1], [10, 0], [10, 10]],
    });
  });

  it('tells points inside from outside for each shape', () => {
    const rect = rectFrom({ x: 0, y: 0 }, { x: 10, y: 10 });
    expect(contains(rect, { x: 5, y: 5 })).toBe(true);
    expect(contains(rect, { x: 11, y: 5 })).toBe(false);
    const circle = circleFrom({ x: 0, y: 0 }, { x: 10, y: 0 });
    expect(contains(circle, { x: 6, y: 6 })).toBe(true);
    expect(contains(circle, { x: 8, y: 8 })).toBe(false);
    const triangle = polygonFrom([{ x: 0, y: 0 }, { x: 20, y: 0 }, { x: 0, y: 20 }]);
    expect(contains(triangle, { x: 4, y: 4 })).toBe(true);
    expect(contains(triangle, { x: 15, y: 15 })).toBe(false);
  });

  it('refuses slivers', () => {
    expect(isUsable(rectFrom({ x: 0, y: 0 }, { x: 100, y: 4 }))).toBe(false);
    expect(isUsable(rectFrom({ x: 0, y: 0 }, { x: 40, y: 40 }))).toBe(true);
    expect(isUsable(circleFrom({ x: 0, y: 0 }, { x: 2, y: 0 }))).toBe(false);
    expect(isUsable(polygonFrom([{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 }]))).toBe(false);
    expect(isUsable(polygonFrom([{ x: 0, y: 0 }, { x: 40, y: 0 }, { x: 0, y: 40 }]))).toBe(true);
  });

  it('keeps drawing inside the picture and labels the middle', () => {
    expect(clampPoint({ x: -5, y: 900 }, 800, 600)).toEqual({ x: 0, y: 600 });
    expect(labelPoint(rectFrom({ x: 0, y: 0 }, { x: 10, y: 20 }))).toEqual({ x: 5, y: 10 });
    expect(labelPoint(polygonFrom([{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 30 }]))).toEqual({ x: 5, y: 15 });
  });
});

import { useEffect, useRef, useState, type PointerEvent } from 'react';
import type { DocRegion, RegionShape } from '@/types/lamma';
import {
  circleFrom,
  clampPoint,
  contains,
  isUsable,
  labelPoint,
  polygonFrom,
  rectFrom,
  type Point,
} from '../regions';

export type RegionTool = 'select' | 'rect' | 'circle' | 'polygon';

function ShapeView({ shape, className }: { shape: RegionShape; className: string }) {
  const common = { className, vectorEffect: 'non-scaling-stroke' as const, strokeWidth: 2 };
  switch (shape.type) {
    case 'rect':
      return <rect x={shape.x} y={shape.y} width={shape.w} height={shape.h} {...common} />;
    case 'circle':
      return <circle cx={shape.x} cy={shape.y} r={shape.r} {...common} />;
    case 'polygon':
      return <polygon points={(shape.points ?? []).map((p) => p.join(',')).join(' ')} {...common} />;
    default:
      return null;
  }
}

/**
 * The base picture with its regions drawn over it. Coordinates are image
 * pixels (the picture's natural size), whatever size it is shown at.
 */
export function RegionCanvas({
  src,
  width,
  height,
  regions,
  selectedId,
  tool,
  readOnly,
  onCreate,
  onSelect,
}: {
  src: string;
  width: number;
  height: number;
  regions: DocRegion[];
  selectedId: string | null;
  tool: RegionTool;
  readOnly: boolean;
  onCreate: (shape: RegionShape) => void;
  onSelect: (id: string | null) => void;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const [start, setStart] = useState<Point | null>(null);
  const [cursor, setCursor] = useState<Point | null>(null);
  const [points, setPoints] = useState<Point[]>([]);

  const [shapeTool, setShapeTool] = useState(tool);
  if (shapeTool !== tool) {
    setShapeTool(tool);
    setStart(null);
    setPoints([]);
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setStart(null);
        setPoints([]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const toImage = (e: PointerEvent<SVGSVGElement>): Point => {
    const el = svg.current;
    const ctm = el?.getScreenCTM();
    if (!el || !ctm) return { x: 0, y: 0 };
    const pt = el.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const p = pt.matrixTransform(ctm.inverse());
    return clampPoint({ x: p.x, y: p.y }, width, height);
  };

  const finishPolygon = (pts: Point[]) => {
    const shape = polygonFrom(pts);
    if (isUsable(shape)) onCreate(shape);
    setPoints([]);
  };

  const closeEnough = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y) <= Math.max(width, height) / 80;

  const onDown = (e: PointerEvent<SVGSVGElement>) => {
    if (readOnly) return;
    const p = toImage(e);
    if (tool === 'select') {
      const hit = [...regions].reverse().find((r) => r.shape && contains(r.shape, p));
      onSelect(hit?.id ?? null);
      return;
    }
    if (tool === 'polygon') {
      if (points.length >= 3 && closeEnough(points[0], p)) finishPolygon(points);
      else setPoints((prev) => [...prev, p]);
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    setStart(p);
    setCursor(p);
  };

  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    if (tool === 'polygon' || start) setCursor(toImage(e));
  };

  const onUp = (e: PointerEvent<SVGSVGElement>) => {
    if (!start || (tool !== 'rect' && tool !== 'circle')) return;
    const end = toImage(e);
    const shape = tool === 'rect' ? rectFrom(start, end) : circleFrom(start, end);
    setStart(null);
    if (isUsable(shape)) onCreate(shape);
  };

  const draft: RegionShape | null =
    start && cursor && tool === 'rect'
      ? rectFrom(start, cursor)
      : start && cursor && tool === 'circle'
        ? circleFrom(start, cursor)
        : null;
  const fontSize = Math.max(12, Math.round(Math.max(width, height) / 45));

  return (
    <div className="relative w-full overflow-hidden rounded-md border border-border bg-muted" dir="ltr">
      <img src={src} alt="" draggable={false} className="block h-auto w-full select-none" />
      <svg
        ref={svg}
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        className={`absolute inset-0 h-full w-full ${tool === 'select' ? 'cursor-default' : 'cursor-crosshair'}`}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onDoubleClick={() => tool === 'polygon' && points.length >= 3 && finishPolygon(points)}
      >
        {regions.map((r) =>
          r.shape ? (
            <g key={r.id}>
              <ShapeView
                shape={r.shape}
                className={
                  r.id === selectedId
                    ? 'fill-amber-400/35 stroke-amber-500'
                    : 'fill-primary/20 stroke-primary'
                }
              />
              {r.label && (
                <text
                  x={labelPoint(r.shape).x}
                  y={labelPoint(r.shape).y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize={fontSize}
                  className="pointer-events-none fill-white stroke-black/70"
                  strokeWidth={fontSize / 6}
                  paintOrder="stroke"
                >
                  {r.label}
                </text>
              )}
            </g>
          ) : null,
        )}
        {draft && <ShapeView shape={draft} className="fill-amber-400/25 stroke-amber-500" />}
        {points.length > 0 && (
          <polyline
            points={[...points, ...(cursor ? [cursor] : [])].map((p) => `${p.x},${p.y}`).join(' ')}
            className="fill-amber-400/20 stroke-amber-500"
            vectorEffect="non-scaling-stroke"
            strokeWidth={2}
          />
        )}
        {points.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={fontSize / 3} className={i === 0 ? 'fill-amber-500' : 'fill-white stroke-amber-500'} vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
    </div>
  );
}
